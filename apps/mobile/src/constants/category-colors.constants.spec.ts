import { colors } from "@cash-fluence/core"
import { CATEGORY_COLOR_MAP } from "./category-colors.constants"

describe("CATEGORY_COLOR_MAP", () => {
	it("maps all 17 core category colors to Tailwind swatch classes and hex values", () => {
		expect(Object.keys(CATEGORY_COLOR_MAP)).toHaveLength(colors.length)

		for (const color of colors) {
			const entry = CATEGORY_COLOR_MAP[color]
			expect(entry).toBeDefined()
			expect(entry.swatchClass).toBe(`bg-${color}-500`)
			expect(entry.hex).toMatch(/^#[0-9a-f]{6}$/i)
		}
	})
})
