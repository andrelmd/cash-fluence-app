import { z } from "zod"
import { colors } from "../../constants/colors.constants"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Color } from "../../types/color.type"

const CategoryBackupSchema = z.object({
	id: z.number().int(),
	name: z.string().min(1),
	color: z.enum(colors as [Color, ...Color[]]),
	monthlyLimit: z.number().finite().nullable(),
})

const TransactionBackupSchema = z.object({
	id: z.number().int(),
	description: z.string(),
	amount: z.number().finite(),
	type: z.enum(TransactionType),
	createDate: z.iso.datetime({ offset: true }),
	dueDate: z.iso.datetime({ offset: true }),
	paymentDate: z.iso.datetime({ offset: true }).nullable(),
	currentInstallment: z.number().int().nullable(),
	installments: z.number().int().nullable(),
	installmentCode: z.string().nullable(),
	paymentMethod: z.string().nullable(),
	createdBy: z.string().nullable().optional(),
	categoryId: z.number().int().nullable().optional(),
})

const TransactionCategoryBackupSchema = z.object({
	transactionId: z.number().int(),
	categoryId: z.number().int(),
})

const PlanningBackupSchema = z.object({
	id: z.number().int(),
	amount: z.number().finite(),
	categoryId: z.number().int(),
	month: z.number().int(),
	year: z.number().int(),
})

const RecurrenceBackupSchema = z.object({
	id: z.number().int(),
	description: z.string(),
	amount: z.number().finite(),
	type: z.enum(TransactionType),
	createDate: z.iso.datetime({ offset: true }),
	dueDate: z.iso.datetime({ offset: true }),
	nextExecutionDate: z.iso.datetime({ offset: true }),
	createdBy: z.string().nullable().optional(),
	categoryId: z.number().int().nullable().optional(),
})

const RecurrenceCategoryBackupSchema = z.object({
	recurrenceId: z.number().int(),
	categoryId: z.number().int(),
})

export const BackupPayloadSchema = z
	.object({
		format: z.literal("cash-fluence-backup"),
		version: z.literal(1),
		exportedAt: z.iso.datetime({ offset: true }),
		data: z.object({
			categories: z.array(CategoryBackupSchema),
			transactions: z.array(TransactionBackupSchema),
			transactionCategories: z.array(TransactionCategoryBackupSchema),
			plannings: z.array(PlanningBackupSchema),
			recurrences: z.array(RecurrenceBackupSchema),
			recurrenceCategories: z.array(RecurrenceCategoryBackupSchema),
		}),
	})
	.superRefine((payload, ctx) => {
		const { categories, transactions, transactionCategories, plannings, recurrences, recurrenceCategories } =
			payload.data

		const categoryIds = collectUniqueIds(categories, "categories", ctx)
		const transactionIds = collectUniqueIds(transactions, "transactions", ctx)
		collectUniqueIds(plannings, "plannings", ctx)
		const recurrenceIds = collectUniqueIds(recurrences, "recurrences", ctx)

		const seenTxCategoryKeys = new Set<string>()
		transactionCategories.forEach((link, index) => {
			const compositeKey = `${link.transactionId}:${link.categoryId}`
			if (seenTxCategoryKeys.has(compositeKey)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "transactionCategories", index],
					message: `Vínculo duplicado em transactionCategories (${link.transactionId}, ${link.categoryId}).`,
				})
			}
			seenTxCategoryKeys.add(compositeKey)

			if (!transactionIds.has(link.transactionId)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "transactionCategories", index, "transactionId"],
					message: `Referência inválida: transação ${link.transactionId} não encontrada.`,
				})
			}
			if (!categoryIds.has(link.categoryId)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "transactionCategories", index, "categoryId"],
					message: `Referência inválida: categoria ${link.categoryId} não encontrada.`,
				})
			}
		})

		const seenRecCategoryKeys = new Set<string>()
		recurrenceCategories.forEach((link, index) => {
			const compositeKey = `${link.recurrenceId}:${link.categoryId}`
			if (seenRecCategoryKeys.has(compositeKey)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "recurrenceCategories", index],
					message: `Vínculo duplicado em recurrenceCategories (${link.recurrenceId}, ${link.categoryId}).`,
				})
			}
			seenRecCategoryKeys.add(compositeKey)

			if (!recurrenceIds.has(link.recurrenceId)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "recurrenceCategories", index, "recurrenceId"],
					message: `Referência inválida: recorrência ${link.recurrenceId} não encontrada.`,
				})
			}
			if (!categoryIds.has(link.categoryId)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "recurrenceCategories", index, "categoryId"],
					message: `Referência inválida: categoria ${link.categoryId} não encontrada.`,
				})
			}
		})

		plannings.forEach((planning, index) => {
			if (!categoryIds.has(planning.categoryId)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "plannings", index, "categoryId"],
					message: `Referência inválida: categoria ${planning.categoryId} não encontrada.`,
				})
			}
		})

		transactions.forEach((transaction, index) => {
			if (transaction.categoryId != null && !categoryIds.has(transaction.categoryId)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "transactions", index, "categoryId"],
					message: `Referência inválida: categoria ${transaction.categoryId} não encontrada.`,
				})
			}
		})

		recurrences.forEach((recurrence, index) => {
			if (recurrence.categoryId != null && !categoryIds.has(recurrence.categoryId)) {
				ctx.addIssue({
					code: "custom",
					path: ["data", "recurrences", index, "categoryId"],
					message: `Referência inválida: categoria ${recurrence.categoryId} não encontrada.`,
				})
			}
		})
	})

function collectUniqueIds(items: Array<{ id: number }>, collectionName: string, ctx: z.RefinementCtx): Set<number> {
	const ids = new Set<number>()
	items.forEach((item, index) => {
		if (ids.has(item.id)) {
			ctx.addIssue({
				code: "custom",
				path: ["data", collectionName, index, "id"],
				message: `ID duplicado em ${collectionName}: ${item.id}.`,
			})
		}
		ids.add(item.id)
	})
	return ids
}

export type BackupPayload = z.infer<typeof BackupPayloadSchema>

export interface BackupImportSummary {
	categories: number
	transactions: number
	transactionCategories: number
	plannings: number
	recurrences: number
	recurrenceCategories: number
}
