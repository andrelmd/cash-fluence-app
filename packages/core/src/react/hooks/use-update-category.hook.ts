import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { Category } from "../../categories/entities/category.model"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"
import { useInvalidateAll } from "../utils/query-invalidation.util"

export function useUpdateCategory() {
	const { categoryService } = useCoreServices()
	const invalidateAllCategories = useInvalidateAll(UseQueryKeys.CATEGORIES)

	const mutationFn = useCallback(
		async (data: Category) => {
			if (data.id) {
				return categoryService.update(data)
			}
			return categoryService.save(data)
		},
		[categoryService]
	)

	return useMutation({
		mutationFn,
		onSuccess: invalidateAllCategories,
	})
}
