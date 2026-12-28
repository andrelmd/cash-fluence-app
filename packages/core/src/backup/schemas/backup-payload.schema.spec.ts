import { describe, expect, it } from "vitest"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { BackupPayload, BackupPayloadSchema } from "./backup-payload.schema"

const createValidPayload = (): BackupPayload => ({
	format: "cash-fluence-backup" as const,
	version: 1 as const,
	exportedAt: "2026-04-10T12:00:00.000Z",
	data: {
		categories: [
			{ id: 1, name: "Alimentação", color: "emerald" as const, monthlyLimit: 1200 },
			{ id: 2, name: "Salário", color: "blue" as const, monthlyLimit: null },
		],
		transactions: [
			{
				id: 10,
				description: "Mercado",
				amount: 250.5,
				type: TransactionType.EXPENSE,
				createDate: "2026-04-01T00:00:00.000Z",
				dueDate: "2026-04-05T00:00:00.000Z",
				paymentDate: "2026-04-05T23:59:59.999Z",
				currentInstallment: 1,
				installments: 2,
				installmentCode: "inst-1",
				paymentMethod: "pix",
				categoryId: null,
			},
			{
				id: 11,
				description: "Freela",
				amount: 1000,
				type: TransactionType.INCOME,
				createDate: "2026-04-02T00:00:00-03:00",
				dueDate: "2026-04-02T00:00:00-03:00",
				paymentDate: null,
				currentInstallment: null,
				installments: null,
				installmentCode: null,
				paymentMethod: null,
			},
		],
		transactionCategories: [
			{ transactionId: 10, categoryId: 1 },
			{ transactionId: 11, categoryId: 2 },
		],
		plannings: [{ id: 20, amount: 1200, categoryId: 1, month: 4, year: 2026 }],
		recurrences: [
			{
				id: 30,
				description: "Aluguel",
				amount: 1800,
				type: TransactionType.EXPENSE,
				createDate: "2026-01-01T00:00:00.000Z",
				dueDate: "2026-01-10T00:00:00.000Z",
				nextExecutionDate: "2026-05-10T00:00:00.000Z",
				categoryId: 1,
			},
		],
		recurrenceCategories: [{ recurrenceId: 30, categoryId: 1 }],
	},
})

describe("BackupPayloadSchema", () => {
	it("accepts a valid payload with all collections and referential integrity", () => {
		const payload = createValidPayload()
		const result = BackupPayloadSchema.safeParse(payload)

		expect(result.success).toBe(true)
	})

	it("accepts empty collections", () => {
		const result = BackupPayloadSchema.safeParse({
			format: "cash-fluence-backup",
			version: 1,
			exportedAt: "2026-04-10T12:00:00.000Z",
			data: {
				categories: [],
				transactions: [],
				transactionCategories: [],
				plannings: [],
				recurrences: [],
				recurrenceCategories: [],
			},
		})

		expect(result.success).toBe(true)
	})

	it("accepts explicit UTC and offset datetimes (+03:00, -03:00, Z) across exportedAt, transactions, and recurrences", () => {
		const payload = createValidPayload()
		payload.exportedAt = "2026-04-10T12:00:00+03:00"
		payload.data.transactions[0].createDate = "2026-04-01T08:30:00-03:00"
		payload.data.transactions[0].dueDate = "2026-04-05T10:15:30+03:00"
		payload.data.transactions[0].paymentDate = "2026-04-05T23:59:59.999Z"
		payload.data.recurrences[0].createDate = "2026-01-01T00:00:00+03:00"
		payload.data.recurrences[0].dueDate = "2026-01-10T00:00:00-03:00"
		payload.data.recurrences[0].nextExecutionDate = "2026-05-10T00:00:00.000Z"

		expect(BackupPayloadSchema.safeParse(payload).success).toBe(true)

		const negativeOffsetExport = createValidPayload()
		negativeOffsetExport.exportedAt = "2026-04-10T12:00:00-03:00"
		expect(BackupPayloadSchema.safeParse(negativeOffsetExport).success).toBe(true)
	})

	it("accepts multiple distinct categories per transaction and per recurrence", () => {
		const payload = createValidPayload()
		payload.data.transactionCategories.push({ transactionId: 10, categoryId: 2 })
		payload.data.recurrenceCategories.push({ recurrenceId: 30, categoryId: 2 })

		expect(BackupPayloadSchema.safeParse(payload).success).toBe(true)
	})

	it("rejects invalid format, version, or datetime without offset", () => {
		const wrongFormat = createValidPayload()
		// @ts-expect-error testing invalid format
		wrongFormat.format = "other-app"
		expect(BackupPayloadSchema.safeParse(wrongFormat).success).toBe(false)

		const wrongVersion = createValidPayload()
		// @ts-expect-error testing invalid version
		wrongVersion.version = 2
		expect(BackupPayloadSchema.safeParse(wrongVersion).success).toBe(false)

		const wrongDate = createValidPayload()
		wrongDate.exportedAt = "2026-04-10T12:00:00"
		expect(BackupPayloadSchema.safeParse(wrongDate).success).toBe(false)

		const wrongTxCreateDate = createValidPayload()
		wrongTxCreateDate.data.transactions[0].createDate = "2026-04-10T12:00:00"
		expect(BackupPayloadSchema.safeParse(wrongTxCreateDate).success).toBe(false)

		const wrongTxPaymentDate = createValidPayload()
		wrongTxPaymentDate.data.transactions[0].paymentDate = "2026-04-10T12:00:00"
		expect(BackupPayloadSchema.safeParse(wrongTxPaymentDate).success).toBe(false)

		const wrongRecNextDate = createValidPayload()
		wrongRecNextDate.data.recurrences[0].nextExecutionDate = "2026-05-10"
		expect(BackupPayloadSchema.safeParse(wrongRecNextDate).success).toBe(false)
	})

	it("rejects invalid category fields, transaction types, and non-finite amounts (NaN / Infinity)", () => {
		const emptyCategoryName = createValidPayload()
		emptyCategoryName.data.categories[0].name = ""
		expect(BackupPayloadSchema.safeParse(emptyCategoryName).success).toBe(false)

		const invalidColor = createValidPayload()
		// @ts-expect-error testing invalid color
		invalidColor.data.categories[0].color = "neon"
		expect(BackupPayloadSchema.safeParse(invalidColor).success).toBe(false)

		const invalidType = createValidPayload()
		// @ts-expect-error testing invalid enum value
		invalidType.data.transactions[0].type = 99
		expect(BackupPayloadSchema.safeParse(invalidType).success).toBe(false)

		const stringType = createValidPayload()
		// @ts-expect-error testing invalid string enum value
		stringType.data.recurrences[0].type = "INCOME"
		expect(BackupPayloadSchema.safeParse(stringType).success).toBe(false)

		const nonFinitePlanning = createValidPayload()
		nonFinitePlanning.data.plannings[0].amount = Number.POSITIVE_INFINITY
		expect(BackupPayloadSchema.safeParse(nonFinitePlanning).success).toBe(false)

		const nanTxAmount = createValidPayload()
		nanTxAmount.data.transactions[0].amount = Number.NaN
		expect(BackupPayloadSchema.safeParse(nanTxAmount).success).toBe(false)

		const negInfRecurrenceAmount = createValidPayload()
		negInfRecurrenceAmount.data.recurrences[0].amount = Number.NEGATIVE_INFINITY
		expect(BackupPayloadSchema.safeParse(negInfRecurrenceAmount).success).toBe(false)

		const nanMonthlyLimit = createValidPayload()
		nanMonthlyLimit.data.categories[0].monthlyLimit = Number.NaN
		expect(BackupPayloadSchema.safeParse(nanMonthlyLimit).success).toBe(false)

		const infMonthlyLimit = createValidPayload()
		infMonthlyLimit.data.categories[0].monthlyLimit = Number.POSITIVE_INFINITY
		expect(BackupPayloadSchema.safeParse(infMonthlyLimit).success).toBe(false)
	})

	it("rejects duplicate ids in categories, transactions, plannings, and recurrences", () => {
		const dupCategories = createValidPayload()
		dupCategories.data.categories.push({ ...dupCategories.data.categories[0] })
		expect(BackupPayloadSchema.safeParse(dupCategories).success).toBe(false)

		const dupTransactions = createValidPayload()
		dupTransactions.data.transactions.push({ ...dupTransactions.data.transactions[0] })
		expect(BackupPayloadSchema.safeParse(dupTransactions).success).toBe(false)

		const dupPlannings = createValidPayload()
		dupPlannings.data.plannings.push({ ...dupPlannings.data.plannings[0] })
		expect(BackupPayloadSchema.safeParse(dupPlannings).success).toBe(false)

		const dupRecurrences = createValidPayload()
		dupRecurrences.data.recurrences.push({ ...dupRecurrences.data.recurrences[0] })
		expect(BackupPayloadSchema.safeParse(dupRecurrences).success).toBe(false)
	})

	it("rejects duplicate composite keys in join tables", () => {
		const dupTransactionCategories = createValidPayload()
		dupTransactionCategories.data.transactionCategories.push({ transactionId: 10, categoryId: 1 })
		expect(BackupPayloadSchema.safeParse(dupTransactionCategories).success).toBe(false)

		const dupRecurrenceCategories = createValidPayload()
		dupRecurrenceCategories.data.recurrenceCategories.push({ recurrenceId: 30, categoryId: 1 })
		expect(BackupPayloadSchema.safeParse(dupRecurrenceCategories).success).toBe(false)
	})

	it("rejects broken foreign key references across all collections", () => {
		const missingPlanningCategory = createValidPayload()
		missingPlanningCategory.data.plannings[0].categoryId = 999
		expect(BackupPayloadSchema.safeParse(missingPlanningCategory).success).toBe(false)

		const missingTxCategoryCategory = createValidPayload()
		missingTxCategoryCategory.data.transactionCategories[0].categoryId = 999
		expect(BackupPayloadSchema.safeParse(missingTxCategoryCategory).success).toBe(false)

		const missingTxCategoryTx = createValidPayload()
		missingTxCategoryTx.data.transactionCategories[0].transactionId = 999
		expect(BackupPayloadSchema.safeParse(missingTxCategoryTx).success).toBe(false)

		const missingRecCategoryCategory = createValidPayload()
		missingRecCategoryCategory.data.recurrenceCategories[0].categoryId = 999
		expect(BackupPayloadSchema.safeParse(missingRecCategoryCategory).success).toBe(false)

		const missingRecCategoryRec = createValidPayload()
		missingRecCategoryRec.data.recurrenceCategories[0].recurrenceId = 999
		expect(BackupPayloadSchema.safeParse(missingRecCategoryRec).success).toBe(false)

		const missingLegacyTxCategory = createValidPayload()
		missingLegacyTxCategory.data.transactions[0].categoryId = 999
		expect(BackupPayloadSchema.safeParse(missingLegacyTxCategory).success).toBe(false)

		const missingLegacyRecCategory = createValidPayload()
		missingLegacyRecCategory.data.recurrences[0].categoryId = 999
		expect(BackupPayloadSchema.safeParse(missingLegacyRecCategory).success).toBe(false)
	})
})
