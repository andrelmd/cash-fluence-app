import { useQuery } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"

export function useFetchCategories() {
	const { categoryService } = useCoreServices()
	const queryKey = useMemo(() => [UseQueryKeys.CATEGORIES], [])

	const getFetchFn = useCallback(() => {
		return async () => categoryService.getAll()
	}, [categoryService])

	return useQuery({
		queryKey,
		queryFn: getFetchFn(),
	})
}
