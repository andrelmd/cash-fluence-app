import { useQuery } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"

export const useFetchPlannings = () => {
	const { planningsService } = useCoreServices()
	const queryKey = useMemo(() => [UseQueryKeys.PLANNINGS], [])

	const getFetchFn = useCallback(() => {
		return async () => planningsService.getAll()
	}, [planningsService])

	return useQuery({
		queryKey,
		queryFn: getFetchFn(),
	})
}
