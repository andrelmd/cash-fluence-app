import { TransactionType } from "@cash-fluence/core"
import dayjs from "dayjs"
import { recurrenceFormSchema } from "./recurrence-form.schema"

const baseInput = {
	id: null,
	type: String(TransactionType.EXPENSE),
	amount: "199,90",
	description: "Internet",
	categoryIds: [1],
	month: "3",
	day: "15",
	createTransaction: false,
}

describe("recurrenceFormSchema", () => {
	it("parses valid recurrence input", () => {
		const parsed = recurrenceFormSchema.parse(baseInput)

		expect(parsed.type).toBe(TransactionType.EXPENSE)
		expect(parsed.amount).toBe(199.9)
		expect(parsed.description).toBe("Internet")
		expect(parsed.month).toBe(3)
		expect(parsed.day).toBe(15)
		expect(parsed.createTransaction).toBe(false)
	})

	it("rejects amount below R$ 1,00 or empty description", () => {
		expect(recurrenceFormSchema.safeParse({ ...baseInput, amount: "0,99" }).success).toBe(false)
		expect(recurrenceFormSchema.safeParse({ ...baseInput, description: "  " }).success).toBe(false)
	})

	it("rejects day exceeding daysInMonth for selected month (e.g. Feb 30 or Apr 31)", () => {
		const febMax = dayjs().date(1).month(1).daysInMonth()
		expect(
			recurrenceFormSchema.safeParse({
				...baseInput,
				month: "1",
				day: String(febMax + 1),
			}).success
		).toBe(false)

		expect(
			recurrenceFormSchema.safeParse({
				...baseInput,
				month: "3", // April has 30 days
				day: "31",
			}).success
		).toBe(false)

		expect(
			recurrenceFormSchema.safeParse({
				...baseInput,
				month: "3",
				day: "30",
			}).success
		).toBe(true)
	})
})
