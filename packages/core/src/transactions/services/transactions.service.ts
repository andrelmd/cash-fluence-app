import dayjs from "dayjs"
import { Between, IsNull, LessThan, LessThanOrEqual } from "../../database/operators/query-operators.helper"
import { SelectOptionsWithoutTable } from "../../database/types/select-options-without-table.type"
import { EntityServiceDelete } from "../../interfaces/entity-service-delete.interface"
import { EntityServiceGetAll } from "../../interfaces/entity-service-get-all.interface"
import { EntityServiceGetMany } from "../../interfaces/entity-service-get-many.interface"
import { EntityServiceGetOne } from "../../interfaces/entity-service-get-one.interface"
import { EntityServiceSave } from "../../interfaces/entity-service-save.interface"
import { EntityServiceUpdate } from "../../interfaces/entity-service-update.interface"
import { IdGenerator } from "../../types/id-generator.type"
import { TransactionType } from "../constants/transaction-type.constants"
import { Transaction } from "../entities/transaction.model"
import { TransactionRepository } from "../entities/transaction-repository"

export class TransactionsService
	implements
		EntityServiceDelete<Transaction>,
		EntityServiceSave<Transaction>,
		EntityServiceGetAll<Transaction>,
		EntityServiceGetOne<Transaction>,
		EntityServiceGetMany<Transaction>,
		EntityServiceUpdate<Transaction>
{
	constructor(
		private readonly repository: TransactionRepository,
		private readonly generateId: IdGenerator = () => globalThis.crypto.randomUUID()
	) {}

	async save(transaction: Transaction): Promise<Transaction> {
		const result = await this.repository.save({ data: transaction })
		const newTransaction = await this.repository.getOne({ where: { id: result.lastInsertId } })

		if (!newTransaction) {
			throw new Error("Transaction not found")
		}

		return newTransaction
	}

	async delete(transaction: Transaction): Promise<void> {
		return this.repository.delete({ where: { id: transaction.id } })
	}

	async getAll(): Promise<Transaction[]> {
		return this.getMany()
	}

	async getByType(type: TransactionType): Promise<Transaction[]> {
		return this.getMany({ where: { type } })
	}

	private createInstallmentTransaction(
		transaction: Transaction,
		transactionCode: string,
		currentInstallment: number,
		installmentNumber: number
	): Transaction {
		const { amount, dueDate, createDate } = transaction
		const monthOffset = installmentNumber - currentInstallment
		const newDueDate = dayjs(dueDate).add(monthOffset, "month")
		const newCreateDate = dayjs(createDate).add(monthOffset, "month")

		return new Transaction({
			...transaction,
			paymentDate: null,
			currentInstallment: installmentNumber,
			amount,
			dueDate: newDueDate,
			createDate: newCreateDate,
			installmentCode: transactionCode,
		})
	}

	async saveInInstallments(transaction: Transaction): Promise<Transaction[]> {
		const { installments, currentInstallment } = transaction
		if (!installments || !currentInstallment) {
			throw new Error("Transactions must have installments")
		}

		const transactionCode = this.generateId()

		const transactionsToSave = Array.from({ length: installments - currentInstallment + 1 }, (_, i) =>
			this.createInstallmentTransaction(transaction, transactionCode, currentInstallment, i + currentInstallment)
		)

		return Promise.all(transactionsToSave.map((t) => this.save(t)))
	}

	async getOne(options: SelectOptionsWithoutTable<Transaction>): Promise<Transaction | null> {
		return this.repository.getOne(options)
	}

	async getMany(options?: SelectOptionsWithoutTable<Transaction>): Promise<Transaction[]> {
		return this.repository.getMany(options)
	}

	async update(transaction: Transaction): Promise<Transaction> {
		await this.repository.update({ data: { ...transaction, id: undefined }, where: { id: transaction.id } })
		const updatedTransaction = await this.repository.getOne({ where: { id: transaction.id } })

		if (!updatedTransaction) {
			throw new Error("Transaction not found")
		}

		return updatedTransaction
	}

	async getTransactionsByDueDate(startDate: dayjs.Dayjs, endDate: dayjs.Dayjs): Promise<Transaction[]> {
		return this.getMany({
			where: {
				dueDate: Between(startDate.startOf("day"), endDate.endOf("day")),
			},
			orderBy: {
				dueDate: "desc",
			},
		})
	}

	async getTransactionsByPaymentDate(startDate: dayjs.Dayjs, endDate: dayjs.Dayjs): Promise<Transaction[]> {
		return this.getMany({
			where: {
				paymentDate: Between(startDate.startOf("day"), endDate.endOf("day")),
			},
			orderBy: {
				dueDate: "desc",
			},
		})
	}

	async getTransactionsByDueDateOrCreationDate(startDate: dayjs.Dayjs, endDate: dayjs.Dayjs): Promise<Transaction[]> {
		return this.getMany({
			where: {
				$or: [
					{ dueDate: Between(startDate.startOf("day"), endDate.endOf("day")) },
					{ createDate: Between(startDate.startOf("day"), endDate.endOf("day")) },
				],
			},
			orderBy: {
				dueDate: "desc",
			},
		})
	}

	async getTransactionByCreationDate(startDate: dayjs.Dayjs, endDate: dayjs.Dayjs): Promise<Transaction[]> {
		return this.getMany({
			where: {
				createDate: Between(startDate.startOf("day"), endDate.endOf("day")),
			},
			orderBy: {
				dueDate: "desc",
			},
		})
	}

	async getUnpaidTransactionsUntil(endDate: dayjs.Dayjs): Promise<Transaction[]> {
		return this.getMany({
			where: {
				paymentDate: IsNull(),
				dueDate: LessThanOrEqual(endDate.endOf("day")),
			},
			orderBy: {
				dueDate: "asc",
			},
		})
	}

	async getPaidBalanceBefore(date: dayjs.Dayjs): Promise<number> {
		const beforeStartOfDay = LessThan(date.startOf("day"))
		const [income, expense] = await Promise.all([
			this.repository.sum({
				column: "amount",
				where: { paymentDate: beforeStartOfDay, type: TransactionType.INCOME },
			}),
			this.repository.sum({
				column: "amount",
				where: { paymentDate: beforeStartOfDay, type: TransactionType.EXPENSE },
			}),
		])

		return income - expense
	}

	async getFirstYear(): Promise<number | null> {
		const firstTransaction = await this.getOne({
			orderBy: {
				dueDate: "asc",
			},
			limit: 1,
		})

		return firstTransaction ? dayjs(firstTransaction.dueDate).year() : null
	}

	async getLastYear(): Promise<number | null> {
		const lastTransaction = await this.getOne({
			orderBy: {
				dueDate: "desc",
			},
			limit: 1,
		})

		return lastTransaction ? dayjs(lastTransaction.dueDate).year() : null
	}

	async getByInstallmentCode(installmentCode: string) {
		return this.getMany({
			where: {
				installmentCode,
			},
		})
	}
}
