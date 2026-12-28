import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"

export interface BalanceValues {
	paid: number
	projected: number
}

export interface BalanceSummary {
	income: BalanceValues
	expense: BalanceValues
	balance: BalanceValues
}

const emptyValues = (): BalanceValues => ({ paid: 0, projected: 0 })

export const calculateBalanceSummary = (transactions: Transaction[] = []): BalanceSummary => {
	const income = emptyValues()
	const expense = emptyValues()

	for (const transaction of transactions) {
		const target = transaction.type === TransactionType.INCOME ? income : expense

		target.projected += transaction.amount
		if (transaction.paymentDate) {
			target.paid += transaction.amount
		}
	}

	return {
		income,
		expense,
		balance: {
			paid: income.paid - expense.paid,
			projected: income.projected - expense.projected,
		},
	}
}
