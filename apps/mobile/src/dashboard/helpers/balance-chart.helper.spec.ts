import { type DailyBalancePoint } from "@cash-fluence/core"
import { computeYAxisBounds, formatChartYLabel, mapDailySeriesToChartData } from "./balance-chart.helper"

const buildSeries = (count: number): DailyBalancePoint[] =>
	Array.from({ length: count }, (_, index) => {
		const day = index + 1
		return {
			date: `${String(day).padStart(2, "0")}/01`,
			day,
			realized: day * 100,
			projected: day * 150,
		}
	})

describe("balance-chart.helper", () => {
	describe("mapDailySeriesToChartData", () => {
		it("returns empty arrays when series is empty", () => {
			expect(mapDailySeriesToChartData([])).toEqual({
				realizedData: [],
				projectedData: [],
			})
		})

		it("maps realized and projected points with spaced X-axis labels", () => {
			const series = buildSeries(12)
			const result = mapDailySeriesToChartData(series)

			expect(result.realizedData).toHaveLength(12)
			expect(result.projectedData).toHaveLength(12)

			expect(result.realizedData[0]).toMatchObject({
				value: 100,
				label: "01/01",
				date: "01/01",
				day: 1,
				realized: 100,
				projected: 150,
			})
			expect(result.realizedData[1].label).toBe("")
			expect(result.realizedData[4].label).toBe("05/01")
			expect(result.realizedData[9].label).toBe("10/01")
			expect(result.realizedData[11].label).toBe("12/01")

			expect(result.projectedData[4]).toMatchObject({
				value: 750,
				date: "05/01",
				day: 5,
				realized: 500,
				projected: 750,
			})
		})

		it("marks today's point with a dashed vertical indicator when todayDay matches", () => {
			const series = buildSeries(10)
			const result = mapDailySeriesToChartData(series, 6)

			expect(result.realizedData[5].showVerticalLine).toBe(true)
			expect(result.realizedData[4].showVerticalLine).toBeUndefined()
		})

		it("handles single-point series with visible label", () => {
			const result = mapDailySeriesToChartData([{ date: "01/04", day: 1, realized: -120, projected: 80 }])

			expect(result.realizedData).toHaveLength(1)
			expect(result.realizedData[0]).toMatchObject({
				value: -120,
				label: "01/04",
				realized: -120,
				projected: 80,
			})
			expect(result.projectedData[0]).toMatchObject({ value: 80 })
		})
	})

	describe("computeYAxisBounds", () => {
		it("returns hasNegative false when series is empty or all values are non-negative", () => {
			expect(computeYAxisBounds([])).toEqual({ hasNegative: false })
			expect(computeYAxisBounds(buildSeries(5))).toEqual({ hasNegative: false })
		})

		it("computes negative bounds when realized has negative values", () => {
			const series: DailyBalancePoint[] = [
				{ date: "01/01", day: 1, realized: 400, projected: 400 },
				{ date: "02/01", day: 2, realized: -250, projected: 100 },
			]

			const bounds = computeYAxisBounds(series)

			expect(bounds.hasNegative).toBe(true)
			expect(bounds.mostNegativeValue).toBe(-250)
			expect(bounds.noOfSectionsBelowXAxis).toBeGreaterThanOrEqual(1)
			expect(bounds.negativeStepValue).toBeGreaterThan(0)
		})

		it("computes negative bounds when only projected has negative values", () => {
			const series: DailyBalancePoint[] = [
				{ date: "01/01", day: 1, realized: 100, projected: 100 },
				{ date: "02/01", day: 2, realized: 0, projected: -800 },
			]

			const bounds = computeYAxisBounds(series)

			expect(bounds.hasNegative).toBe(true)
			expect(bounds.mostNegativeValue).toBe(-800)
			expect(bounds.noOfSectionsBelowXAxis).toBe(4)
			expect(bounds.negativeStepValue).toBe(200)
		})

		it("handles all-negative or non-positive series cleanly", () => {
			const series: DailyBalancePoint[] = [
				{ date: "01/01", day: 1, realized: 0, projected: -100 },
				{ date: "02/01", day: 2, realized: -400, projected: -400 },
			]

			const bounds = computeYAxisBounds(series)

			expect(bounds).toEqual({
				hasNegative: true,
				mostNegativeValue: -400,
				noOfSectionsBelowXAxis: 4,
				negativeStepValue: 100,
			})
		})
	})

	describe("formatChartYLabel", () => {
		it("formats numeric strings with formatCompactCurrency and preserves non-numeric strings", () => {
			expect(formatChartYLabel("1500")).toContain("1,5")
			expect(formatChartYLabel("-200")).toContain("200")
			expect(formatChartYLabel("N/A")).toBe("N/A")
			expect(formatChartYLabel("")).toBe("")
		})
	})
})
