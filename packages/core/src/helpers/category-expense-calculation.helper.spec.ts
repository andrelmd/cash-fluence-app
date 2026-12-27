import dayjs from "dayjs"
import { describe, expect, it } from "vitest"
import { Category } from "../categories/entities/category.model"
import { Planning } from "../plannings/entities/planning.model"
import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"
import { calculateCategoryExpenses } from "./category-expense-calculation.helper"

const categories = [
	new Category({ id: 1, name: "Alimentação", color: "amber", monthlyLimit: 100 }),
	new Category({ id: 2, name: "Transporte", color: "blue", monthlyLimit: 200 }),
	new Category({ id: 3, name: "Lazer", color: "green" }),
]

const expense = (amount: number, categoryIds: number[], paid = false) =>
	new Transaction({
		amount,
		categoryIds,
		description: "Gasto",
		dueDate: dayjs("2026-01-10"),
		paymentDate: paid ? dayjs("2026-01-12") : null,
		type: TransactionType.EXPENSE,
	})

describe("calculateCategoryExpenses", () => {
	it("uses the planning of the month over the category limit and computes budget status", () => {
		const result = calculateCategoryExpenses([expense(60, [1], true), expense(100, [2])], categories, [
			new Planning({ amount: 50, categoryId: 1, month: 0, year: 2026 }),
		])

		expect(result.map((item) => item.name)).toEqual(["Transporte", "Alimentação", "Lazer"])

		const food = result.find((item) => item.categoryId === 1)!
		expect(food.planned).toBe(50)
		expect(food.plannedSource).toBe("planning")
		expect(food.projected).toBe(60)
		expect(food.realized).toBe(60)
		expect(food.percentage).toBe(120)
		expect(food.remaining).toBe(-10)
		expect(food.exceededAmount).toBe(10)

		const transport = result.find((item) => item.categoryId === 2)!
		expect(transport.planned).toBe(200)
		expect(transport.plannedSource).toBe("limit")
		expect(transport.percentage).toBe(50)
		expect(transport.realized).toBe(0)
	})

	it("keeps percentage and remaining empty when there is no limit or planning", () => {
		const leisure = calculateCategoryExpenses([expense(20, [3])], categories).find((item) => item.categoryId === 3)!

		expect(leisure.planned).toBeNull()
		expect(leisure.plannedSource).toBeNull()
		expect(leisure.percentage).toBeNull()
		expect(leisure.remaining).toBeNull()
		expect(leisure.exceededAmount).toBe(0)
	})

	it("groups expenses without a known category into a fallback bucket", () => {
		const result = calculateCategoryExpenses([expense(20, []), expense(10, [99])], categories)
		const uncategorized = result.find((item) => item.categoryId === null)!

		expect(uncategorized.name).toBe("Sem categoria")
		expect(uncategorized.projected).toBe(30)
		expect(uncategorized.planned).toBeNull()
		expect(result[0].categoryId).toBeNull()
	})

	it("ignores income transactions and expands amounts per category", () => {
		const income = new Transaction({
			amount: 500,
			description: "Salário",
			dueDate: dayjs("2026-01-05"),
			type: TransactionType.INCOME,
		})
		const result = calculateCategoryExpenses([income, expense(80, [1, 2], true)], categories)

		expect(result.find((item) => item.categoryId === 1)?.projected).toBe(80)
		expect(result.find((item) => item.categoryId === 2)?.projected).toBe(80)
	})

	it("treats a zero planning as an explicit budget", () => {
		const food = calculateCategoryExpenses([expense(30, [1])], categories, [
			new Planning({ amount: 0, categoryId: 1, month: 0, year: 2026 }),
		]).find((item) => item.categoryId === 1)!

		expect(food.planned).toBe(0)
		expect(food.plannedSource).toBe("planning")
		expect(food.exceededAmount).toBe(30)
	})
})
