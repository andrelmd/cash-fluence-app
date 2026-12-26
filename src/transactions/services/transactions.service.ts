import dayjs from "dayjs"
import { v4 as uuid } from "uuid"
import { Between } from "../../database/operators/query-operators.helper"
import { TSelectOptionsWithoutTable } from "../../database/types/select-options-without-table.type"
import { IEntityServiceDelete } from "../../interfaces/entity-service-delete.interface"
import { IEntityServiceGetAll } from "../../interfaces/entity-service-get-all.interface"
import { IEntityServiceGetMany } from "../../interfaces/entity-service-get-many.interface"
import { IEntityServiceGetOne } from "../../interfaces/entity-service-get-one.interface"
import { IEntityServiceSave } from "../../interfaces/entity-service-save.interface"
import { IEntityServiceUpdate } from "../../interfaces/entity-service-update.interface"
import { TransactionType } from "../constants/transaction-type.constants"
import { Transaction } from "../entities/transaction.model"
import { TransactionRepository } from "../entities/transaction-repository"

export class TransactionsService
	implements
		IEntityServiceDelete<Transaction>,
		IEntityServiceSave<Transaction>,
		IEntityServiceGetAll<Transaction>,
		IEntityServiceGetOne<Transaction>,
		IEntityServiceGetMany<Transaction>,
		IEntityServiceUpdate<Transaction>
{
	private repository: TransactionRepository

	constructor(repository: TransactionRepository) {
		this.repository = repository
	}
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
		transcationCode: string,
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
			installmentCode: transcationCode,
		})
	}

	async saveInInstallments(transaction: Transaction): Promise<Transaction[]> {
		const { installments, currentInstallment } = transaction
		if (!installments || !currentInstallment) {
			throw new Error("Transactions must have installments")
		}

		const transactionCode = uuid()

		const transactionsToSave = Array.from({ length: installments - currentInstallment + 1 }, (_, i) =>
			this.createInstallmentTransaction(transaction, transactionCode, currentInstallment, i + currentInstallment)
		)

		return Promise.all(transactionsToSave.map((t) => this.save(t)))
	}

	async getOne(options: TSelectOptionsWithoutTable<Transaction>): Promise<Transaction | null> {
		return this.repository.getOne(options)
	}

	async getMany(options?: TSelectOptionsWithoutTable<Transaction>): Promise<Transaction[]> {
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

	async getFirstYear() {
		const firstTransaction = await this.getOne({
			orderBy: {
				dueDate: "asc",
			},
			limit: 1,
		})

		if (!firstTransaction) {
			throw new Error("No transactions found")
		}

		return dayjs(firstTransaction.dueDate).year()
	}

	async getLastYear() {
		const lastTransaction = await this.getOne({
			orderBy: {
				dueDate: "desc",
			},
			limit: 1,
		})

		if (!lastTransaction) {
			throw new Error("No transactions found")
		}

		return dayjs(lastTransaction.dueDate).year()
	}

	async getByInstallmentCode(installmentCode: string) {
		return this.getMany({
			where: {
				installmentCode,
			},
		})
	}
}
