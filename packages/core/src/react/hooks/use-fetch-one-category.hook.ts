import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { UseQueryKeys } from "../../constants/use-query-keys.constants"
import { useCoreServices } from "../contexts/core-services.context"

export function useFetchOneCategory(id: number) {
	const { categoryService } = useCoreServices()
	const queryKey = useMemo(() => [UseQueryKeys.CATEGORIES, { id }], [id])

	return useQuery({
		queryKey,
		queryFn: () => categoryService.getById(id),
	})
}
