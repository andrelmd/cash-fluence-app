import { useQuery } from "@tanstack/react-query"
import { Dayjs } from "dayjs"
import { useCallback, useMemo } from "react"
import { UseQueryKeys } from "../constants/use-query-keys.constants"
import { GreaterThanOrEqual, LessThanOrEqual } from "../database/operators/query-operators.helper"
import { TransactionFilterType } from "../transactions/constants/transaction-filter-type.constants"
import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { transactionsService } from "../transactions/services/transactions-service-impl"

interface UseFetchTransactionsOptions {
	type?: TransactionType
	startDate?: Dayjs
	endDate?: Dayjs
	installmentCode?: string
	filterType?: TransactionFilterType
}

export function useFetchTransactions(options: UseFetchTransactionsOptions = {}) {
	const { type, startDate, endDate, installmentCode, filterType = TransactionFilterType.ALL } = options
	const startDateKey = startDate?.format("YYYY-MM-DD")
	const endDateKey = endDate?.format("YYYY-MM-DD")

	const queryKey = useMemo(
		() => [UseQueryKeys.TRANSACTIONS, type, startDateKey, endDateKey, installmentCode, filterType],
		[type, startDateKey, endDateKey, installmentCode, filterType]
	)

	const getFetchFn = useCallback(() => {
		if (type !== undefined) {
			return () => transactionsService.getByType(type)
		}

		if (startDate && endDate) {
			switch (filterType) {
				case TransactionFilterType.DUE_DATE:
					return () => transactionsService.getTransactionsByDueDate(startDate, endDate)
				case TransactionFilterType.CREATE_DATE:
					return () => transactionsService.getTransactionByCreationDate(startDate, endDate)
				case TransactionFilterType.PAYMENT_DATE:
					return () => transactionsService.getTransactionsByPaymentDate(startDate, endDate)
				default:
					return () => transactionsService.getTransactionsByDueDateOrCreationDate(startDate, endDate)
			}
		}

		if (startDate) {
			return () =>
				transactionsService.getMany({
					where: {
						dueDate: GreaterThanOrEqual(startDate),
					},
				})
		}
		if (endDate) {
			return () =>
				transactionsService.getMany({
					where: {
						dueDate: LessThanOrEqual(endDate),
					},
				})
		}

		if (installmentCode) {
			return () => transactionsService.getByInstallmentCode(installmentCode)
		}

		return () => transactionsService.getAll()
	}, [type, startDate, endDate, installmentCode, filterType])

	return useQuery({
		queryKey,
		queryFn: getFetchFn(),
	})
}
