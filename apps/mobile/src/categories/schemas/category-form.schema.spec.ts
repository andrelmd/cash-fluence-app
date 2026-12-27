import { categoryFormSchema } from "./category-form.schema"

describe("categoryFormSchema", () => {
	it("parses valid category with monthlyLimit", () => {
		const parsed = categoryFormSchema.parse({
			name: "Alimentação",
			color: "orange",
			monthlyLimit: "1.500,00",
		})

		expect(parsed).toEqual({
			name: "Alimentação",
			color: "orange",
			monthlyLimit: 1500,
		})
	})

	it("transforms empty or whitespace-only monthlyLimit to null (never undefined)", () => {
		const fromEmpty = categoryFormSchema.parse({
			id: 1,
			name: "Lazer",
			color: "blue",
			monthlyLimit: "",
		})
		expect(fromEmpty.monthlyLimit).toBeNull()

		const fromWhitespace = categoryFormSchema.parse({
			id: 1,
			name: "Lazer",
			color: "blue",
			monthlyLimit: "   ",
		})
		expect(fromWhitespace.monthlyLimit).toBeNull()

		const fromUndefined = categoryFormSchema.parse({
			name: "Lazer",
			color: "blue",
		})
		expect(fromUndefined.monthlyLimit).toBeNull()
	})

	it("rejects non-empty monthlyLimit below R$ 1,00", () => {
		expect(
			categoryFormSchema.safeParse({
				name: "Saúde",
				color: "red",
				monthlyLimit: "0,00",
			}).success
		).toBe(false)

		expect(
			categoryFormSchema.safeParse({
				name: "Saúde",
				color: "red",
				monthlyLimit: "0,99",
			}).success
		).toBe(false)
	})

	it("rejects empty name or invalid color", () => {
		expect(
			categoryFormSchema.safeParse({
				name: "   ",
				color: "red",
				monthlyLimit: "",
			}).success
		).toBe(false)

		expect(
			categoryFormSchema.safeParse({
				name: "Transporte",
				color: "invalid-color",
				monthlyLimit: "",
			}).success
		).toBe(false)
	})
})
