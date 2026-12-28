import { useQuery } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { useCoreServices } from "../contexts/core-services.context"

interface UseFetchRecurrencesOptions {
	type?: TransactionType
}

export function useFetchRecurrences(options: UseFetchRecurrencesOptions = {}) {
	const { recurrencesService } = useCoreServices()
	const queryKey = useMemo(() => [UseQueryKeys.RECURRENCES, options], [options])

	const getFetchFn = useCallback(() => {
		const { type } = options
		if (type !== undefined) {
			return () => recurrencesService.getByType(type)
		}

		return () => recurrencesService.getAll()
	}, [recurrencesService, options])

	const query = useQuery({
		queryKey,
		queryFn: getFetchFn(),
	})

	return { ...query }
}
