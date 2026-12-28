import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { Recurrence } from "../../recurrences/entities/recurrence.model"
import { useCoreServices } from "../contexts/core-services.context"
import { useInvalidateAll } from "../utils/query-invalidation.util"

export function useUpdateRecurrence() {
	const { recurrencesService } = useCoreServices()
	const invalidateAllTransactions = useInvalidateAll(UseQueryKeys.RECURRENCES)

	const mutationFn = useCallback(
		async (recurrence: Recurrence) => {
			if (recurrence.id) {
				return recurrencesService.update(recurrence)
			}

			return recurrencesService.save(recurrence)
		},
		[recurrencesService]
	)

	return useMutation({
		mutationFn,
		onSuccess: invalidateAllTransactions,
	})
}
