import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"

export const useFetchFirstYearTransaction = () => {
	const { transactionsService } = useCoreServices()
	const queryKey = useMemo(() => [UseQueryKeys.FIRST_YEAR_TRANSACTION], [])

	return useQuery({
		queryKey,
		queryFn: async () => transactionsService.getFirstYear(),
	})
}
