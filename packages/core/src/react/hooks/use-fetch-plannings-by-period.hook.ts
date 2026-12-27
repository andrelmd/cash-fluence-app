import { useQuery } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"

interface UseFetchPlanningsByPeriodOptions {
	month: number
	year: number
}

export const useFetchPlanningsByPeriod = (options: UseFetchPlanningsByPeriodOptions) => {
	const { planningsService } = useCoreServices()
	const { month, year } = options

	const queryKey = useMemo(() => [UseQueryKeys.PLANNINGS, month, year], [month, year])

	const getFetchFn = useCallback(() => {
		return async () => planningsService.getByDate(month, year)
	}, [planningsService, month, year])

	return useQuery({
		queryKey,
		queryFn: getFetchFn(),
	})
}
