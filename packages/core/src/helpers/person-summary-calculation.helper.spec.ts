import dayjs from "dayjs"
import { describe, expect, it } from "vitest"
import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"
import { calculatePersonSummary, extractUniquePeople, UNASSIGNED_PERSON_KEY } from "./person-summary-calculation.helper"

function makeTx(overrides: Partial<ConstructorParameters<typeof Transaction>[0]> = {}) {
	return new Transaction({
		amount: 100,
		description: "Compra",
		dueDate: dayjs("2026-12-10"),
		type: TransactionType.EXPENSE,
		...overrides,
	})
}

describe("person-summary-calculation.helper", () => {
	it("extracts unique sorted person names", () => {
		const people = extractUniquePeople([
			makeTx({ createdBy: "Jessica" }),
			makeTx({ createdBy: "André" }),
			makeTx({ createdBy: "Jessica" }),
			makeTx({ createdBy: null }),
		])

		expect(people).toEqual(["André", "Jessica"])
	})

	it("calculates totals and 50/50 split differences across two people", () => {
		const result = calculatePersonSummary([
			makeTx({ amount: 600, createdBy: "André", type: TransactionType.EXPENSE }),
			makeTx({ amount: 200, createdBy: "Jessica", type: TransactionType.EXPENSE }),
			makeTx({ amount: 1000, createdBy: "Jessica", type: TransactionType.INCOME }),
			makeTx({ amount: 50, createdBy: null, type: TransactionType.EXPENSE }),
		])

		expect(result.hasAssignedPeople).toBe(true)
		expect(result.assignedPeopleCount).toBe(2)
		expect(result.totalAssignedExpense).toBe(800)
		expect(result.fairSharePerPerson).toBe(400)

		const andre = result.items.find((i) => i.name === "André")
		const jessica = result.items.find((i) => i.name === "Jessica")
		const unassigned = result.items.find((i) => i.key === UNASSIGNED_PERSON_KEY)

		expect(andre).toMatchObject({ expense: 600, income: 0, splitDifference: 200 })
		expect(jessica).toMatchObject({ expense: 200, income: 1000, splitDifference: -200 })
		expect(unassigned).toMatchObject({ expense: 50, isUnassigned: true, splitDifference: null })
	})
})
