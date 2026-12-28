import dayjs from "dayjs"
import { describe, expect, it } from "vitest"
import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"
import { calculateBalanceSummary } from "./balance-summary-calculation.helper"

const paid = (type: TransactionType, amount: number, name: string) =>
	new Transaction({
		amount,
		description: name,
		dueDate: dayjs("2026-01-10"),
		paymentDate: dayjs("2026-01-10"),
		type,
	})

const unpaid = (type: TransactionType, amount: number, name: string) =>
	new Transaction({
		amount,
		description: name,
		dueDate: dayjs("2026-01-20"),
		type,
	})

describe("calculateBalanceSummary", () => {
	it("separates paid and projected values by type and calculates balance", () => {
		const summary = calculateBalanceSummary([
			paid(TransactionType.INCOME, 1000, "Salário"),
			unpaid(TransactionType.INCOME, 200, "Bônus"),
			paid(TransactionType.EXPENSE, 300, "Aluguel"),
			unpaid(TransactionType.EXPENSE, 150, "Conta de luz"),
		])

		expect(summary.income).toEqual({ paid: 1000, projected: 1200 })
		expect(summary.expense).toEqual({ paid: 300, projected: 450 })
		expect(summary.balance).toEqual({ paid: 700, projected: 750 })
	})

	it("returns zeros for an empty list", () => {
		expect(calculateBalanceSummary([])).toEqual({
			income: { paid: 0, projected: 0 },
			expense: { paid: 0, projected: 0 },
			balance: { paid: 0, projected: 0 },
		})
	})
})
