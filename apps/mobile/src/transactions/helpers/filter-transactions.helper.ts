import { type Transaction } from "@cash-fluence/core"

export type TransactionPaymentStatusFilter = "all" | "paid" | "pending"

export interface TransactionFilterCriteria {
	search: string
	categoryId: number | null
	paymentStatus: TransactionPaymentStatusFilter
}

const normalize = (value: string): string =>
	value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.trim()
		.toLocaleLowerCase("pt-BR")

export const filterTransactions = (
	transactions: Transaction[] | null | undefined,
	criteria: TransactionFilterCriteria
): Transaction[] => {
	if (!transactions) return []

	const normalizedSearch = normalize(criteria.search)

	return transactions.filter((transaction) => {
		if (criteria.categoryId !== null && !transaction.categoryIds.includes(criteria.categoryId)) {
			return false
		}

		if (criteria.paymentStatus === "paid" && !transaction.paymentDate) {
			return false
		}

		if (criteria.paymentStatus === "pending" && transaction.paymentDate !== null) {
			return false
		}

		if (!normalizedSearch) {
			return true
		}

		const matchesDescription = normalize(transaction.description).includes(normalizedSearch)
		const matchesPaymentMethod = transaction.paymentMethod
			? normalize(transaction.paymentMethod).includes(normalizedSearch)
			: false

		return matchesDescription || matchesPaymentMethod
	})
}
