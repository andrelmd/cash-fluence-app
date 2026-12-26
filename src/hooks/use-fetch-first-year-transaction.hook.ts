import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { UseQueryKeys } from "../constants/use-query-keys.constants"
import { transactionsService } from "../transactions/services/transactions-service-impl"

export const useFetchFirstYearTransaction = () => {
	const queryKey = useMemo(() => [UseQueryKeys.FIRST_YEAR_TRANSACTION], [])

	return useQuery({
		queryKey,
		queryFn: async () => transactionsService.getFirstYear(),
	})
}
