import { planningFormSchema } from "./planning-form.schema"

describe("planningFormSchema", () => {
	it("parses valid planning input", () => {
		const parsed = planningFormSchema.parse({
			amount: "1.200,00",
			categoryId: "3",
			month: "3",
			year: "2026",
		})

		expect(parsed).toEqual({
			amount: 1200,
			categoryId: 3,
			month: 3,
			year: 2026,
		})
	})

	it("rejects amount below R$ 1,00", () => {
		expect(
			planningFormSchema.safeParse({
				amount: "0,50",
				categoryId: "1",
				month: "0",
				year: "2026",
			}).success
		).toBe(false)
	})

	it("rejects missing categoryId, invalid month, and year below 1900", () => {
		expect(
			planningFormSchema.safeParse({
				amount: "100,00",
				categoryId: "",
				month: "0",
				year: "2026",
			}).success
		).toBe(false)

		expect(
			planningFormSchema.safeParse({
				amount: "100,00",
				categoryId: "1",
				month: "12",
				year: "2026",
			}).success
		).toBe(false)

		expect(
			planningFormSchema.safeParse({
				amount: "100,00",
				categoryId: "1",
				month: "5",
				year: "1899",
			}).success
		).toBe(false)
	})
})
