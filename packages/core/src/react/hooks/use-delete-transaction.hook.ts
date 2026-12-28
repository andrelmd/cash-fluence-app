import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { Transaction } from "../../transactions/entities/transaction.model"
import { useCoreServices } from "../contexts/core-services.context"
import { useInvalidateAll } from "../utils/query-invalidation.util"

export function useDeleteTransaction() {
	const { transactionsService } = useCoreServices()
	const invalidateAllTransactions = useInvalidateAll(UseQueryKeys.TRANSACTIONS)

	const mutationFn = useCallback(
		async (transaction: Transaction) => {
			return transactionsService.delete(transaction)
		},
		[transactionsService]
	)

	return useMutation({
		mutationFn,
		onSuccess: invalidateAllTransactions,
	})
}
