import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { Transaction } from "../../transactions/entities/transaction.model"
import { useCoreServices } from "../contexts/core-services.context"
import { useInvalidateAll } from "../utils/query-invalidation.util"

export function useUpdateTransaction() {
	const { transactionsService } = useCoreServices()
	const invalidateAllTransactions = useInvalidateAll(UseQueryKeys.TRANSACTIONS)

	const mutationFn = useCallback(
		async ({ saveInInstallments, transaction }: { transaction: Transaction; saveInInstallments: boolean }) => {
			if (transaction.id) {
				return transactionsService.update(transaction)
			}

			return saveInInstallments
				? transactionsService.saveInInstallments(transaction)
				: transactionsService.save(transaction)
		},
		[transactionsService]
	)

	return useMutation({
		mutationFn,
		onSuccess: invalidateAllTransactions,
	})
}
