import dayjs, { Dayjs } from "dayjs"
import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { UnitOfWork } from "../../database/interfaces/unit-of-work.interface"
import { BackupTransactionalScope } from "../../services/core-services.interface"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Color } from "../../types/color.type"
import { BackupImportSummary, BackupPayload, BackupPayloadSchema } from "../schemas/backup-payload.schema"

const DELETE_CHUNK_SIZE = 500

interface CategoryRow {
	id: number
	name: string
	color: Color
	monthlyLimit: number | null
}

interface TransactionRow {
	id: number
	description: string
	amount: number
	type: TransactionType
	createDate: Dayjs | Date | string
	dueDate: Dayjs | Date | string
	paymentDate: Dayjs | Date | string | null
	currentInstallment: number | null
	installments: number | null
	installmentCode: string | null
	paymentMethod: string | null
	createdBy?: string | null
	categoryId?: number | null
}

interface TransactionCategoryRow {
	transactionId: number
	categoryId: number
}

interface PlanningRow {
	id: number
	amount: number
	categoryId: number
	month: number
	year: number
}

interface RecurrenceRow {
	id: number
	description: string
	amount: number
	type: TransactionType
	createDate: Dayjs | Date | string
	dueDate: Dayjs | Date | string
	nextExecutionDate: Dayjs | Date | string
	createdBy?: string | null
	categoryId?: number | null
}

interface RecurrenceCategoryRow {
	recurrenceId: number
	categoryId: number
}

export class BackupService {
	constructor(
		private readonly executor: DatabaseExecutor,
		private readonly unitOfWork: UnitOfWork<BackupTransactionalScope>,
		private readonly now: () => Date = () => new Date()
	) {}

	async exportJson(): Promise<string> {
		const [categories, transactions, transactionCategories, plannings, recurrences, recurrenceCategories] =
			await Promise.all([
				this.executor.find<CategoryRow>({ table: Tables.CATEGORIES, orderBy: { id: "asc" } }),
				this.executor.find<TransactionRow>({ table: Tables.TRANSACTIONS, orderBy: { id: "asc" } }),
				this.executor.find<TransactionCategoryRow>({
					table: Tables.TRANSACTION_CATEGORIES,
					orderBy: { transactionId: "asc", categoryId: "asc" },
				}),
				this.executor.find<PlanningRow>({ table: Tables.PLANNINGS, orderBy: { id: "asc" } }),
				this.executor.find<RecurrenceRow>({ table: Tables.RECURRENCES, orderBy: { id: "asc" } }),
				this.executor.find<RecurrenceCategoryRow>({
					table: Tables.RECURRENCE_CATEGORIES,
					orderBy: { recurrenceId: "asc", categoryId: "asc" },
				}),
			])

		const payload: BackupPayload = {
			format: "cash-fluence-backup",
			version: 1,
			exportedAt: this.now().toISOString(),
			data: {
				categories: categories.map((category) => ({
					id: category.id,
					name: category.name,
					color: category.color,
					monthlyLimit: category.monthlyLimit ?? null,
				})),
				transactions: transactions.map((transaction) => ({
					id: transaction.id,
					description: transaction.description,
					amount: transaction.amount,
					type: transaction.type,
					createDate: toIsoString(transaction.createDate),
					dueDate: toIsoString(transaction.dueDate),
					paymentDate: toNullableIsoString(transaction.paymentDate),
					currentInstallment: transaction.currentInstallment ?? null,
					installments: transaction.installments ?? null,
					installmentCode: transaction.installmentCode ?? null,
					paymentMethod: transaction.paymentMethod ?? null,
					createdBy: transaction.createdBy ?? null,
					categoryId: transaction.categoryId ?? null,
				})),
				transactionCategories: transactionCategories.map((link) => ({
					transactionId: link.transactionId,
					categoryId: link.categoryId,
				})),
				plannings: plannings.map((planning) => ({
					id: planning.id,
					amount: planning.amount,
					categoryId: planning.categoryId,
					month: planning.month,
					year: planning.year,
				})),
				recurrences: recurrences.map((recurrence) => ({
					id: recurrence.id,
					description: recurrence.description,
					amount: recurrence.amount,
					type: recurrence.type,
					createDate: toIsoString(recurrence.createDate),
					dueDate: toIsoString(recurrence.dueDate),
					nextExecutionDate: toIsoString(recurrence.nextExecutionDate),
					createdBy: recurrence.createdBy ?? null,
					categoryId: recurrence.categoryId ?? null,
				})),
				recurrenceCategories: recurrenceCategories.map((link) => ({
					recurrenceId: link.recurrenceId,
					categoryId: link.categoryId,
				})),
			},
		}

		return JSON.stringify(payload, null, 2)
	}

	async importJson(rawJson: string): Promise<BackupImportSummary> {
		const payload = this.parseAndValidatePayload(rawJson)

		await this.unitOfWork.run(async ({ tx }) => {
			await this.clearExistingData(tx)
			await this.insertBackupData(tx, payload)
		})

		return {
			categories: payload.data.categories.length,
			transactions: payload.data.transactions.length,
			transactionCategories: payload.data.transactionCategories.length,
			plannings: payload.data.plannings.length,
			recurrences: payload.data.recurrences.length,
			recurrenceCategories: payload.data.recurrenceCategories.length,
		}
	}

	private parseAndValidatePayload(rawJson: string): BackupPayload {
		let parsed: unknown
		try {
			parsed = JSON.parse(rawJson)
		} catch {
			throw new Error("Arquivo de backup inválido: JSON malformado.")
		}

		const validation = BackupPayloadSchema.safeParse(parsed)
		if (!validation.success) {
			const firstIssue = validation.error.issues[0]
			const detail = firstIssue?.message ?? "estrutura ou integridade referencial inválida."
			throw new Error(`Arquivo de backup inválido: ${detail}`)
		}

		return validation.data
	}

	private async clearExistingData(tx: DatabaseExecutor): Promise<void> {
		await this.deleteJoinTableRows<"transactionId", TransactionCategoryRow>(
			tx,
			Tables.TRANSACTION_CATEGORIES,
			"transactionId"
		)
		await this.deleteJoinTableRows<"recurrenceId", RecurrenceCategoryRow>(
			tx,
			Tables.RECURRENCE_CATEGORIES,
			"recurrenceId"
		)
		await this.deleteEntityTableRows(tx, Tables.PLANNINGS)
		await this.deleteEntityTableRows(tx, Tables.TRANSACTIONS)
		await this.deleteEntityTableRows(tx, Tables.RECURRENCES)
		await this.deleteEntityTableRows(tx, Tables.CATEGORIES)
	}

	private async deleteJoinTableRows<TKey extends string, TRow extends Record<TKey, number>>(
		tx: DatabaseExecutor,
		table: Tables,
		foreignKey: TKey
	): Promise<void> {
		const rows = await tx.find<TRow>({ table })
		const uniqueKeys = Array.from(new Set(rows.map((row) => row[foreignKey])))

		for (const chunk of chunkValues(uniqueKeys, DELETE_CHUNK_SIZE)) {
			await tx.delete({ table, where: { [foreignKey]: chunk } })
		}
	}

	private async deleteEntityTableRows(tx: DatabaseExecutor, table: Tables): Promise<void> {
		const rows = await tx.find<{ id: number }>({ table })
		const uniqueIds = Array.from(new Set(rows.map((row) => row.id)))

		for (const chunk of chunkValues(uniqueIds, DELETE_CHUNK_SIZE)) {
			await tx.delete({ table, where: { id: chunk } })
		}
	}

	private async insertBackupData(tx: DatabaseExecutor, payload: BackupPayload): Promise<void> {
		const { categories, transactions, transactionCategories, plannings, recurrences, recurrenceCategories } =
			payload.data

		for (const category of categories) {
			await tx.save({
				table: Tables.CATEGORIES,
				data: {
					id: category.id,
					name: category.name,
					color: category.color,
					monthlyLimit: category.monthlyLimit,
				},
			})
		}

		for (const transaction of transactions) {
			await tx.save({
				table: Tables.TRANSACTIONS,
				data: {
					id: transaction.id,
					description: transaction.description,
					amount: transaction.amount,
					type: transaction.type,
					createDate: dayjs(transaction.createDate),
					dueDate: dayjs(transaction.dueDate),
					paymentDate: transaction.paymentDate ? dayjs(transaction.paymentDate) : null,
					currentInstallment: transaction.currentInstallment,
					installments: transaction.installments,
					installmentCode: transaction.installmentCode,
					paymentMethod: transaction.paymentMethod,
					createdBy: transaction.createdBy ?? null,
					categoryId: transaction.categoryId ?? null,
				},
			})
		}

		for (const link of transactionCategories) {
			await tx.save({
				table: Tables.TRANSACTION_CATEGORIES,
				data: {
					transactionId: link.transactionId,
					categoryId: link.categoryId,
				},
			})
		}

		for (const planning of plannings) {
			await tx.save({
				table: Tables.PLANNINGS,
				data: {
					id: planning.id,
					amount: planning.amount,
					categoryId: planning.categoryId,
					month: planning.month,
					year: planning.year,
				},
			})
		}

		for (const recurrence of recurrences) {
			await tx.save({
				table: Tables.RECURRENCES,
				data: {
					id: recurrence.id,
					description: recurrence.description,
					amount: recurrence.amount,
					type: recurrence.type,
					createDate: dayjs(recurrence.createDate),
					dueDate: dayjs(recurrence.dueDate),
					nextExecutionDate: dayjs(recurrence.nextExecutionDate),
					createdBy: recurrence.createdBy ?? null,
					categoryId: recurrence.categoryId ?? null,
				},
			})
		}

		for (const link of recurrenceCategories) {
			await tx.save({
				table: Tables.RECURRENCE_CATEGORIES,
				data: {
					recurrenceId: link.recurrenceId,
					categoryId: link.categoryId,
				},
			})
		}
	}
}

function toIsoString(value: Dayjs | Date | string): string {
	if (dayjs.isDayjs(value) || value instanceof Date) {
		return value.toISOString()
	}
	return value
}

function toNullableIsoString(value: Dayjs | Date | string | null | undefined): string | null {
	if (value == null) return null
	return toIsoString(value)
}

function chunkValues<TValue>(values: TValue[], size: number): TValue[][] {
	const chunks: TValue[][] = []
	for (let index = 0; index < values.length; index += size) {
		chunks.push(values.slice(index, index + size))
	}
	return chunks
}
