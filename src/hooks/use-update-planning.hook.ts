import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { UseQueryKeys } from "../constants/use-query-keys.constants"
import { Planning } from "../plannings/entities/planning.model"
import { planningsService } from "../plannings/services/plannings-service-impl"
import { useInvalidateAll } from "../utils/query-invalidation.util"

export const useUpdatePlanning = () => {
	const invalidateAllPlannings = useInvalidateAll(UseQueryKeys.PLANNINGS)

	const mutationFn = useCallback(async (data: Planning) => {
		if (data.id) {
			return planningsService.update(data)
		}
		return planningsService.save(data)
	}, [])

	return useMutation({
		mutationFn,
		onSuccess: invalidateAllPlannings,
	})
}
