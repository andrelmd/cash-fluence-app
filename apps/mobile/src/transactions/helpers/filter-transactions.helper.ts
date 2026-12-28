import { type Transaction, UNASSIGNED_PERSON_KEY } from "@cash-fluence/core"

export type TransactionPaymentStatusFilter = "all" | "paid" | "pending"

export interface TransactionFilterCriteria {
	search: string
	categoryId: number | null
	paymentStatus: TransactionPaymentStatusFilter
	createdBy?: string | null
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

		if (criteria.createdBy) {
			if (criteria.createdBy === UNASSIGNED_PERSON_KEY) {
				if (transaction.createdBy?.trim()) return false
			} else if (transaction.createdBy?.trim() !== criteria.createdBy) {
				return false
			}
		}

		if (!normalizedSearch) {
			return true
		}

		const matchesDescription = normalize(transaction.description).includes(normalizedSearch)
		const matchesPaymentMethod = transaction.paymentMethod
			? normalize(transaction.paymentMethod).includes(normalizedSearch)
			: false
		const matchesCreatedBy = transaction.createdBy
			? normalize(transaction.createdBy).includes(normalizedSearch)
			: false

		return matchesDescription || matchesPaymentMethod || matchesCreatedBy
	})
}
