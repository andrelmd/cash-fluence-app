import { describe, expect, it } from "vitest"
import { Category } from "../entities/category.model"
import { filterCategories } from "./filter-categories.helper"

const categories = [
	new Category({ id: 1, name: "Saúde", color: "red" }),
	new Category({ id: 2, name: "Café da manhã", color: "amber" }),
	new Category({ id: 3, name: "Transporte", color: "blue" }),
]

describe("filterCategories", () => {
	it("returns all categories for an empty or whitespace-only term", () => {
		expect(filterCategories(categories, "")).toEqual(categories)
		expect(filterCategories(categories, "   ")).toEqual(categories)
	})

	it("filters by name ignoring case, accents and surrounding whitespace", () => {
		expect(filterCategories(categories, "  SAUDE  ")).toEqual([categories[0]])
		expect(filterCategories(categories, "cafe")).toEqual([categories[1]])
	})

	it("returns an empty array when nothing matches", () => {
		expect(filterCategories(categories, "inexistente")).toEqual([])
	})

	it("handles null/undefined data", () => {
		expect(filterCategories(null, "saude")).toEqual([])
		expect(filterCategories(undefined, "")).toEqual([])
	})
})
