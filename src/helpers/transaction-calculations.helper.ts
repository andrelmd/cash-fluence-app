import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"

export const getTransactionNetAmount = (transaction: Transaction): number => {
	return transaction.type === TransactionType.INCOME ? transaction.amount : -transaction.amount
}

export const sumTransactions = (transactions: Transaction[] = []): number => {
	return transactions.reduce((total, transaction) => total + transaction.amount, 0)
}

export const sumPaidTransactions = (transactions: Transaction[] = []): number => {
	return transactions
		.filter((transaction) => transaction.paymentDate)
		.reduce((total, transaction) => total + transaction.amount, 0)
}
