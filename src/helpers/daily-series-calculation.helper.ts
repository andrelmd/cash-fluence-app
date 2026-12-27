import { Dayjs } from "dayjs"
import { Transaction } from "../transactions/entities/transaction.model"
import { getTransactionNetAmount } from "./transaction-calculations.helper"

export interface DailyBalancePoint {
	date: string
	day: number
	realized: number
	projected: number
}

const getDayIndexInMonth = (value: Dayjs, month: Dayjs): number | null => {
	if (!value.isSame(month, "month")) return null

	return value.date() - 1
}

const createEmptyBuckets = (daysInMonth: number): number[] => Array.from({ length: daysInMonth }, () => 0)

const accumulateBuckets = (
	month: Dayjs,
	realizedDelta: number[],
	projectedDelta: number[],
	initialValue: number
): DailyBalancePoint[] => {
	let realized = initialValue
	let projected = initialValue
	const points: DailyBalancePoint[] = []

	for (let day = 0; day < realizedDelta.length; day++) {
		realized += realizedDelta[day]
		projected += projectedDelta[day]

		points.push({
			date: month.date(day + 1).format("DD/MM"),
			day: day + 1,
			realized,
			projected,
		})
	}

	return points
}

export const calculateResultSeries = (month: Dayjs, obligations: Transaction[] = []): DailyBalancePoint[] => {
	if (obligations.length === 0) return []

	const daysInMonth = month.daysInMonth()
	const realizedDelta = createEmptyBuckets(daysInMonth)
	const projectedDelta = createEmptyBuckets(daysInMonth)

	for (const transaction of obligations) {
		const dayIndex = getDayIndexInMonth(transaction.dueDate, month)
		if (dayIndex === null) continue

		const netAmount = getTransactionNetAmount(transaction)
		projectedDelta[dayIndex] += netAmount
		if (transaction.paymentDate) {
			realizedDelta[dayIndex] += netAmount
		}
	}

	return accumulateBuckets(month, realizedDelta, projectedDelta, 0)
}

export interface BalanceSeriesInput {
	month: Dayjs
	openingBalance?: number
	obligations?: Transaction[]
	paidInMonth?: Transaction[]
	unpaidUntilEnd?: Transaction[]
}

export const calculateBalanceSeries = ({
	month,
	openingBalance = 0,
	obligations = [],
	paidInMonth = [],
	unpaidUntilEnd = [],
}: BalanceSeriesInput): DailyBalancePoint[] => {
	const transactionsById = new Map<string, Transaction>()

	for (const transaction of [...obligations, ...paidInMonth, ...unpaidUntilEnd]) {
		const key =
			transaction.id !== null
				? String(transaction.id)
				: `${transaction.dueDate.valueOf()}-${transaction.amount}-${transaction.description}`
		transactionsById.set(key, transaction)
	}

	if (transactionsById.size === 0 && openingBalance === 0) return []

	const daysInMonth = month.daysInMonth()
	const realizedDelta = createEmptyBuckets(daysInMonth)
	const projectedDelta = createEmptyBuckets(daysInMonth)
	const monthStart = month.startOf("month")
	const monthEnd = month.endOf("month")

	for (const transaction of transactionsById.values()) {
		const netAmount = getTransactionNetAmount(transaction)

		if (transaction.paymentDate) {
			const paidDayIndex = getDayIndexInMonth(transaction.paymentDate, month)

			if (paidDayIndex !== null) {
				realizedDelta[paidDayIndex] += netAmount
				projectedDelta[paidDayIndex] += netAmount
				continue
			}

			if (transaction.paymentDate.isAfter(monthEnd)) {
				const dueDayIndex = getDayIndexInMonth(transaction.dueDate, month)
				if (dueDayIndex !== null) projectedDelta[dueDayIndex] += netAmount
			}

			continue
		}

		if (transaction.dueDate.isAfter(monthEnd)) continue

		if (transaction.dueDate.isBefore(monthStart)) {
			projectedDelta[0] += netAmount
			continue
		}

		const dueDayIndex = getDayIndexInMonth(transaction.dueDate, month)
		if (dueDayIndex !== null) projectedDelta[dueDayIndex] += netAmount
	}

	return accumulateBuckets(month, realizedDelta, projectedDelta, openingBalance)
}
