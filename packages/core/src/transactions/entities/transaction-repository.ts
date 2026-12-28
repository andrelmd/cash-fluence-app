import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { MutationResult } from "../../database/interfaces/mutation-result.interface"
import { RepositoryDelete } from "../../database/interfaces/repository-delete.interface"
import { RepositoryGetMany } from "../../database/interfaces/repository-get-many.interface"
import { RepositoryGetOne } from "../../database/interfaces/repository-get-one.interface"
import { RepositorySave } from "../../database/interfaces/repository-save.interface"
import { RepositoryUpdate } from "../../database/interfaces/repository-update.interface"
import { DeleteOptionsWithoutTable } from "../../database/types/delete-options-without-table.type"
import { SaveOptionsWithoutTable } from "../../database/types/save-options-without-table.type"
import { SelectOptionsWithoutTable } from "../../database/types/select-options-without-table.type"
import { SumOptionsWithoutTable } from "../../database/types/sum-options-without-table.type"
import { UpdateOptionsWithoutTable } from "../../database/types/update-options-without-table.type"
import { Transaction } from "./transaction.model"

interface TransactionCategoryLink {
	transactionId: number
	categoryId: number
}

export class TransactionRepository
	implements
		RepositoryDelete<Transaction>,
		RepositoryGetMany<Transaction>,
		RepositoryGetOne<Transaction>,
		RepositorySave<Transaction>,
		RepositoryUpdate<Transaction>
{
	constructor(
		private readonly source: DatabaseExecutor,
		private readonly table: Tables
	) {}

	async save(entity: SaveOptionsWithoutTable<Transaction>): Promise<MutationResult> {
		const { categoryIds, ...transactionData } = entity.data
		const result = await this.source.save({ table: this.table, data: transactionData as Transaction })

		if (categoryIds && categoryIds.length > 0) {
			await Promise.all(
				categoryIds.map((categoryId) =>
					this.source.save<TransactionCategoryLink>({
						table: Tables.TRANSACTION_CATEGORIES,
						data: { transactionId: result.lastInsertId, categoryId },
					})
				)
			)
		}

		return result
	}

	async update(options: UpdateOptionsWithoutTable<Transaction>): Promise<MutationResult> {
		const { categoryIds, ...transactionData } = options.data
		const result = await this.source.update({
			table: this.table,
			data: transactionData as Transaction,
			where: options.where,
		})

		const transactionId = options.where?.id as number
		if (transactionId && categoryIds !== undefined) {
			await this.source.delete<TransactionCategoryLink>({
				table: Tables.TRANSACTION_CATEGORIES,
				where: { transactionId },
			})

			await Promise.all(
				categoryIds.map((categoryId) =>
					this.source.save<TransactionCategoryLink>({
						table: Tables.TRANSACTION_CATEGORIES,
						data: { transactionId, categoryId },
					})
				)
			)
		}

		return result
	}

	delete(options: DeleteOptionsWithoutTable<Transaction>): Promise<void> {
		return this.source.delete({ table: this.table, ...options })
	}

	async sum(options: SumOptionsWithoutTable<Transaction>): Promise<number> {
		return this.source.sum<Transaction>({ table: this.table, ...options })
	}

	async getMany(options?: SelectOptionsWithoutTable<Transaction>): Promise<Transaction[]> {
		const transactions = await this.source.find<Transaction>({ table: this.table, ...options })
		const transactionIds = transactions
			.map((transaction) => transaction.id)
			.filter((id): id is number => id != null)

		if (transactionIds.length === 0) {
			return transactions.map((transaction) => new Transaction({ ...transaction, categoryIds: [] }))
		}

		const categories = await this.source.find<{ categoryId: number; transactionId: number }>({
			table: Tables.TRANSACTION_CATEGORIES,
			where: { transactionId: transactionIds },
		})

		return transactions.map((transaction) => {
			return new Transaction({
				...transaction,
				categoryIds: categories
					.filter((category) => category.transactionId === transaction.id)
					.map((category) => category.categoryId),
			})
		})
	}

	async getOne(options: SelectOptionsWithoutTable<Transaction>): Promise<Transaction | null> {
		const transaction = await this.source.findOne<Transaction>({ table: this.table, ...options })

		if (!transaction) return null

		const categories = await this.source.find<{ categoryId: number; transactionId: number }>({
			table: Tables.TRANSACTION_CATEGORIES,
			where: { transactionId: transaction.id! },
		})

		return new Transaction({
			...transaction,
			categoryIds: categories.map((category) => category.categoryId),
		})
	}
}
