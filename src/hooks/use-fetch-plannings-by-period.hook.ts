import { useQuery } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { UseQueryKeys } from "../constants/use-query-keys.constants"
import { planningsService } from "../plannings/services/plannings-service-impl"

interface UseFetchPlanningsByPeriodOptions {
	month: number
	year: number
}

export const useFetchPlanningsByPeriod = (options: UseFetchPlanningsByPeriodOptions) => {
	const { month, year } = options

	const queryKey = useMemo(() => [UseQueryKeys.PLANNINGS, month, year], [month, year])

	const getFetchFn = useCallback(() => {
		return async () => planningsService.getByDate(month, year)
	}, [month, year])

	return useQuery({
		queryKey,
		queryFn: getFetchFn(),
	})
}
