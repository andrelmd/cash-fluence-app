import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { Planning } from "../../plannings/entities/planning.model"
import { useCoreServices } from "../contexts/core-services.context"
import { useInvalidateAll } from "../utils/query-invalidation.util"

export const useDeletePlanning = () => {
	const { planningsService } = useCoreServices()
	const invalidateAllPlannings = useInvalidateAll(UseQueryKeys.PLANNINGS)

	const mutationFn = useCallback(
		async (data: Planning) => {
			if (data.id) {
				return planningsService.delete(data)
			}
			return planningsService.save(data)
		},
		[planningsService]
	)

	return useMutation({
		mutationFn,
		onSuccess: invalidateAllPlannings,
	})
}
