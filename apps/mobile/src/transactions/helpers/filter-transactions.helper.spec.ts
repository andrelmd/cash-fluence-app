import { Transaction, TransactionType } from "@cash-fluence/core"
import dayjs from "dayjs"
import { filterTransactions } from "./filter-transactions.helper"

const sampleTransactions: Transaction[] = [
	new Transaction({
		id: 1,
		description: "Supermercado Pão de Açúcar",
		amount: 250,
		type: TransactionType.EXPENSE,
		dueDate: dayjs("2026-04-10"),
		paymentDate: dayjs("2026-04-10"),
		paymentMethod: "Cartão de crédito",
		categoryIds: [1, 2],
	}),
	new Transaction({
		id: 2,
		description: "Salário Mensal",
		amount: 5000,
		type: TransactionType.INCOME,
		dueDate: dayjs("2026-04-05"),
		paymentDate: null,
		paymentMethod: "PIX",
		categoryIds: [3],
	}),
	new Transaction({
		id: 3,
		description: "Internet Fibra",
		amount: 120,
		type: TransactionType.EXPENSE,
		dueDate: dayjs("2026-04-15"),
		paymentDate: null,
		paymentMethod: null,
		categoryIds: [],
	}),
]

describe("filterTransactions", () => {
	it("returns empty array when transactions is null or undefined", () => {
		expect(filterTransactions(undefined, { search: "", categoryId: null, paymentStatus: "all" })).toEqual([])
		expect(filterTransactions(null, { search: "", categoryId: null, paymentStatus: "all" })).toEqual([])
	})

	it("returns all transactions when no filters are active", () => {
		expect(filterTransactions(sampleTransactions, { search: "", categoryId: null, paymentStatus: "all" })).toEqual(
			sampleTransactions
		)
	})

	it("filters by accent- and case-insensitive search on description and paymentMethod", () => {
		expect(
			filterTransactions(sampleTransactions, { search: "pao de acucar", categoryId: null, paymentStatus: "all" })
		).toEqual([sampleTransactions[0]])

		expect(
			filterTransactions(sampleTransactions, { search: "credito", categoryId: null, paymentStatus: "all" })
		).toEqual([sampleTransactions[0]])

		expect(
			filterTransactions(sampleTransactions, { search: "pix", categoryId: null, paymentStatus: "all" })
		).toEqual([sampleTransactions[1]])

		const withAlimentacao = [
			new Transaction({
				id: 4,
				description: "Alimentação Saudável",
				amount: 90,
				type: TransactionType.EXPENSE,
				dueDate: dayjs("2026-04-12"),
				categoryIds: [1],
			}),
		]
		expect(
			filterTransactions(withAlimentacao, { search: "alimentacao", categoryId: null, paymentStatus: "all" })
		).toEqual(withAlimentacao)
	})

	it("filters by categoryId when non-null", () => {
		expect(filterTransactions(sampleTransactions, { search: "", categoryId: 2, paymentStatus: "all" })).toEqual([
			sampleTransactions[0],
		])
		expect(filterTransactions(sampleTransactions, { search: "", categoryId: 99, paymentStatus: "all" })).toEqual([])
	})

	it("filters by paymentStatus (paid vs pending)", () => {
		expect(filterTransactions(sampleTransactions, { search: "", categoryId: null, paymentStatus: "paid" })).toEqual(
			[sampleTransactions[0]]
		)
		expect(
			filterTransactions(sampleTransactions, { search: "", categoryId: null, paymentStatus: "pending" })
		).toEqual([sampleTransactions[1], sampleTransactions[2]])
	})

	it("combines search, categoryId, and paymentStatus filters", () => {
		expect(
			filterTransactions(sampleTransactions, {
				search: "salario",
				categoryId: 3,
				paymentStatus: "pending",
			})
		).toEqual([sampleTransactions[1]])
	})
})
