import { TransactionType } from "../transactions/constants/transaction-type.constants"

export function isIncome(type: TransactionType | null) {
	return type === TransactionType.INCOME ? true : false
}
