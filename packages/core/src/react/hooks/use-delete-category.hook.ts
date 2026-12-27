import { useMutation } from "@tanstack/react-query"
import { useCallback } from "react"
import { Category } from "../../categories/entities/category.model"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"
import { useInvalidateAll } from "../utils/query-invalidation.util"

export function useDeleteCategory() {
	const { categoryService } = useCoreServices()
	const invalidateAllCategories = useInvalidateAll(UseQueryKeys.CATEGORIES)

	const mutationFn = useCallback(
		async (category: Category) => {
			return categoryService.delete(category)
		},
		[categoryService]
	)

	return useMutation({
		mutationFn,
		onSuccess: invalidateAllCategories,
	})
}
