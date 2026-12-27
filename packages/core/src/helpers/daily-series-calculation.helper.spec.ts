import dayjs from "dayjs"
import { describe, expect, it } from "vitest"
import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"
import { calculateBalanceSeries, calculateResultSeries } from "./daily-series-calculation.helper"

const transaction = ({
	amount,
	description,
	dueDate,
	paymentDate,
	type = TransactionType.EXPENSE,
}: {
	amount: number
	description: string
	dueDate: string
	paymentDate?: string
	type?: TransactionType
}) =>
	new Transaction({
		amount,
		description,
		dueDate: dayjs(dueDate),
		paymentDate: paymentDate ? dayjs(paymentDate) : null,
		type,
	})

describe("calculateResultSeries", () => {
	const month = dayjs("2026-01-01")

	it("accumulates projected by due date and paid as a subset", () => {
		const series = calculateResultSeries(month, [
			transaction({
				amount: 1000,
				description: "Salário",
				dueDate: "2026-01-05",
				paymentDate: "2026-01-05",
				type: TransactionType.INCOME,
			}),
			transaction({ amount: 300, description: "Aluguel", dueDate: "2026-01-10" }),
			transaction({
				amount: 100,
				description: "Internet",
				dueDate: "2026-01-10",
				paymentDate: "2026-01-15",
			}),
		])

		expect(series).toHaveLength(31)
		expect(series[4]).toMatchObject({ day: 5, realized: 1000, projected: 1000 })
		expect(series[9]).toMatchObject({ day: 10, realized: 900, projected: 600 })
		expect(series[30]).toMatchObject({ day: 31, realized: 900, projected: 600 })
	})

	it("returns an empty series when there are no obligations", () => {
		expect(calculateResultSeries(month, [])).toEqual([])
	})
})

describe("calculateBalanceSeries", () => {
	const month = dayjs("2026-01-01")

	it("starts from the opening balance and projects unpaid and overdue entries", () => {
		const series = calculateBalanceSeries({
			month,
			openingBalance: 500,
			obligations: [
				transaction({ amount: 300, description: "Aluguel", dueDate: "2026-01-10" }),
				transaction({
					amount: 100,
					description: "Internet",
					dueDate: "2026-01-15",
					paymentDate: "2026-01-20",
				}),
				transaction({
					amount: 50,
					description: "Curso",
					dueDate: "2026-01-25",
					paymentDate: "2026-02-03",
				}),
			],
			paidInMonth: [
				transaction({
					amount: 40,
					description: "Cartão",
					dueDate: "2025-12-20",
					paymentDate: "2026-01-03",
				}),
				transaction({
					amount: 1000,
					description: "Salário",
					dueDate: "2026-01-05",
					paymentDate: "2026-01-05",
					type: TransactionType.INCOME,
				}),
			],
			unpaidUntilEnd: [
				transaction({ amount: 70, description: "Conta atrasada", dueDate: "2025-12-15" }),
				transaction({ amount: 300, description: "Aluguel", dueDate: "2026-01-10" }),
			],
		})

		expect(series).toHaveLength(31)
		expect(series[0]).toMatchObject({ day: 1, realized: 500, projected: 430 })
		expect(series[2]).toMatchObject({ day: 3, realized: 460, projected: 390 })
		expect(series[4]).toMatchObject({ day: 5, realized: 1460, projected: 1390 })
		expect(series[9]).toMatchObject({ day: 10, realized: 1460, projected: 1090 })
		expect(series[19]).toMatchObject({ day: 20, realized: 1360, projected: 990 })
		expect(series[24]).toMatchObject({ day: 25, realized: 1360, projected: 940 })
		expect(series[30]).toMatchObject({ day: 31, realized: 1360, projected: 940 })
	})

	it("returns empty when there is no opening balance and no relevant transaction", () => {
		expect(calculateBalanceSeries({ month, openingBalance: 0 })).toEqual([])
	})
})
