import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderHook, waitFor } from "@testing-library/react"
import React from "react"
import { describe, expect, it, vi } from "vitest"
import { Category } from "../../categories/entities/category.model"
import { CoreServices } from "../../services/core-services.interface"
import { CoreServicesProvider } from "../contexts/core-services.context"
import { useFetchCategories } from "./use-fetch-categories.hook"

describe("useFetchCategories", () => {
	it("fetches categories from CoreServicesProvider", async () => {
		const categories = [new Category({ id: 1, name: "Alimentação", color: "emerald" })]
		const getAll = vi.fn().mockResolvedValue(categories)
		const services = {
			categoryService: { getAll },
		} as unknown as CoreServices

		const queryClient = new QueryClient({
			defaultOptions: { queries: { retry: false } },
		})

		const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
			<CoreServicesProvider services={services}>
				<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
			</CoreServicesProvider>
		)

		const { result } = renderHook(() => useFetchCategories(), { wrapper })

		await waitFor(() => expect(result.current.isSuccess).toBe(true))
		expect(getAll).toHaveBeenCalledTimes(1)
		expect(result.current.data).toEqual(categories)
	})
})
