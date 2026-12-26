import { describe, expect, it } from "vitest"
import { buildSpentByCategoryMap } from "./build-spent-by-category-map.helper"

describe("buildSpentByCategoryMap", () => {
	it("maps category name to projected spent amount", () => {
		const map = buildSpentByCategoryMap([
			{ category: "Saúde", planned: 100, projected: 42.5, realized: 20, percentage: 42.5, color: "red" },
			{ category: "Transporte", planned: 200, projected: 80, realized: 80, percentage: 40, color: "blue" },
		])

		expect(map.get("Saúde")).toBe(42.5)
		expect(map.get("Transporte")).toBe(80)
		expect(map.size).toBe(2)
	})

	it("returns an empty map for empty input", () => {
		expect(buildSpentByCategoryMap([]).size).toBe(0)
	})
})
