import { describe, expect, it } from "vitest"
import { CategoryExpenseSummary } from "../../helpers/category-expense-calculation.helper"
import { buildSpentByCategoryMap } from "./build-spent-by-category-map.helper"

const summary = (overrides: Partial<CategoryExpenseSummary>): CategoryExpenseSummary => ({
	categoryId: 1,
	name: "Saúde",
	color: "red",
	planned: 100,
	plannedSource: "limit",
	projected: 42.5,
	realized: 20,
	percentage: 42.5,
	remaining: 57.5,
	exceededAmount: 0,
	...overrides,
})

describe("buildSpentByCategoryMap", () => {
	it("maps category id to projected spent amount", () => {
		const map = buildSpentByCategoryMap([
			summary({ categoryId: 1, name: "Saúde", projected: 42.5 }),
			summary({ categoryId: 2, name: "Transporte", projected: 80 }),
		])

		expect(map.get(1)).toBe(42.5)
		expect(map.get(2)).toBe(80)
		expect(map.size).toBe(2)
	})

	it("ignores the uncategorized bucket", () => {
		const map = buildSpentByCategoryMap([summary({ categoryId: null, name: "Sem categoria", projected: 10 })])

		expect(map.size).toBe(0)
	})

	it("returns an empty map for empty input", () => {
		expect(buildSpentByCategoryMap([]).size).toBe(0)
	})
})
