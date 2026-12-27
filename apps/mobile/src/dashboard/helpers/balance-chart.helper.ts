import { formatCompactCurrency, type DailyBalancePoint } from "@cash-fluence/core"
import { type lineDataItem } from "react-native-gifted-charts"

export type ChartSeriesMode = "balance" | "result"

export interface BalanceChartDataPoint extends lineDataItem {
	value: number
	date: string
	day: number
	realized: number
	projected: number
}

export interface MappedBalanceChartData {
	realizedData: BalanceChartDataPoint[]
	projectedData: BalanceChartDataPoint[]
}

export interface YAxisBounds {
	hasNegative: boolean
	mostNegativeValue?: number
	noOfSectionsBelowXAxis?: number
	negativeStepValue?: number
}

const DEFAULT_NO_OF_SECTIONS = 4

export const formatChartYLabel = (label: string): string => {
	const trimmed = label.trim()
	if (trimmed.length === 0) return label

	const numeric = Number(trimmed)
	return Number.isFinite(numeric) ? formatCompactCurrency(numeric) : label
}

const shouldShowDayLabel = (day: number, index: number, totalLength: number): boolean =>
	day === 1 || day % 5 === 0 || index === totalLength - 1

export const mapDailySeriesToChartData = (
	series: DailyBalancePoint[],
	todayDay: number | null = null
): MappedBalanceChartData => {
	if (series.length === 0) {
		return { realizedData: [], projectedData: [] }
	}

	const totalLength = series.length
	const realizedData: BalanceChartDataPoint[] = []
	const projectedData: BalanceChartDataPoint[] = []

	for (let index = 0; index < totalLength; index++) {
		const point = series[index]
		const isToday = todayDay !== null && point.day === todayDay

		realizedData.push({
			value: point.realized,
			label: shouldShowDayLabel(point.day, index, totalLength) ? point.date : "",
			date: point.date,
			day: point.day,
			realized: point.realized,
			projected: point.projected,
			...(isToday
				? {
						showVerticalLine: true,
						verticalLineStrokeDashArray: [3, 3],
						verticalLineColor: "#737373",
						verticalLineThickness: 1,
					}
				: {}),
		})

		projectedData.push({
			value: point.projected,
			date: point.date,
			day: point.day,
			realized: point.realized,
			projected: point.projected,
		})
	}

	return { realizedData, projectedData }
}

export const computeYAxisBounds = (
	series: DailyBalancePoint[],
	noOfSections: number = DEFAULT_NO_OF_SECTIONS
): YAxisBounds => {
	if (series.length === 0) {
		return { hasNegative: false }
	}

	let minValue = Infinity
	let maxValue = -Infinity

	for (const point of series) {
		minValue = Math.min(minValue, point.realized, point.projected)
		maxValue = Math.max(maxValue, point.realized, point.projected)
	}

	if (minValue >= 0) {
		return { hasNegative: false }
	}

	const safeSections = Math.max(1, noOfSections)
	const positiveMax = Math.max(0, maxValue)

	let noOfSectionsBelowXAxis = safeSections
	if (positiveMax > 0) {
		const positiveStep = positiveMax / safeSections
		const rawSections = Math.ceil(Math.abs(minValue) / positiveStep)
		noOfSectionsBelowXAxis = Math.min(safeSections, Math.max(1, rawSections))
	}

	const negativeStepValue = Math.abs(minValue) / noOfSectionsBelowXAxis

	return {
		hasNegative: true,
		mostNegativeValue: minValue,
		noOfSectionsBelowXAxis,
		negativeStepValue,
	}
}
