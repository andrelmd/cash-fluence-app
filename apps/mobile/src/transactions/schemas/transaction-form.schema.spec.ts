import { TransactionType } from "@cash-fluence/core"
import dayjs from "dayjs"
import { transactionFormSchema } from "./transaction-form.schema"

const baseValidInput = {
	id: null,
	type: String(TransactionType.EXPENSE),
	amount: "150,00",
	description: "Supermercado",
	categoryIds: [1, 2],
	paymentMethod: "PIX",
	createDate: new Date("2026-04-10T12:00:00Z"),
	dueDate: new Date("2026-04-15T12:00:00Z"),
	isPaid: false,
	paymentDate: null,
	isInstallment: false,
	installments: null,
	currentInstallment: null,
}

describe("transactionFormSchema", () => {
	it("parses valid non-installment unpaid transaction", () => {
		const parsed = transactionFormSchema.parse(baseValidInput)

		expect(parsed.type).toBe(TransactionType.EXPENSE)
		expect(parsed.amount).toBe(150)
		expect(parsed.description).toBe("Supermercado")
		expect(dayjs.isDayjs(parsed.createDate)).toBe(true)
		expect(dayjs.isDayjs(parsed.dueDate)).toBe(true)
		expect(parsed.paymentDate).toBeNull()
		expect(parsed.installments).toBeNull()
		expect(parsed.currentInstallment).toBeNull()
	})

	it("rejects empty or whitespace-only description", () => {
		const result = transactionFormSchema.safeParse({
			...baseValidInput,
			description: "   ",
		})

		expect(result.success).toBe(false)
	})

	it("rejects amount below R$ 1,00 or empty", () => {
		expect(transactionFormSchema.safeParse({ ...baseValidInput, amount: "" }).success).toBe(false)
		expect(transactionFormSchema.safeParse({ ...baseValidInput, amount: "0,00" }).success).toBe(false)
		expect(transactionFormSchema.safeParse({ ...baseValidInput, amount: "0,99" }).success).toBe(false)
		expect(transactionFormSchema.safeParse({ ...baseValidInput, amount: "1,00" }).success).toBe(true)
	})

	it("clears paymentDate to null when isPaid is false even if a date was passed", () => {
		const parsed = transactionFormSchema.parse({
			...baseValidInput,
			isPaid: false,
			paymentDate: new Date("2026-04-15T12:00:00Z"),
		})

		expect(parsed.paymentDate).toBeNull()
	})

	it("requires paymentDate when isPaid is true", () => {
		expect(
			transactionFormSchema.safeParse({
				...baseValidInput,
				isPaid: true,
				paymentDate: null,
			}).success
		).toBe(false)

		const parsed = transactionFormSchema.parse({
			...baseValidInput,
			isPaid: true,
			paymentDate: new Date("2026-04-12T12:00:00Z"),
		})
		expect(dayjs.isDayjs(parsed.paymentDate)).toBe(true)
	})

	it("validates installments when isInstallment is true", () => {
		expect(
			transactionFormSchema.safeParse({
				...baseValidInput,
				isInstallment: true,
				installments: "",
				currentInstallment: "",
			}).success
		).toBe(false)

		expect(
			transactionFormSchema.safeParse({
				...baseValidInput,
				isInstallment: true,
				installments: "3",
				currentInstallment: "4",
			}).success
		).toBe(false)

		const parsed = transactionFormSchema.parse({
			...baseValidInput,
			isInstallment: true,
			installments: "3",
			currentInstallment: "2",
		})
		expect(parsed.installments).toBe(3)
		expect(parsed.currentInstallment).toBe(2)
	})
})
