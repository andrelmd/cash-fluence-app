import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { useDelayedLoading } from "./use-delayed-loading.hook"

describe("useDelayedLoading", () => {
	afterEach(() => {
		vi.useRealTimers()
	})

	it("only shows the skeleton after the delay", () => {
		vi.useFakeTimers()
		const { result } = renderHook(() => useDelayedLoading(true, 300))

		expect(result.current).toBe(false)
		act(() => vi.advanceTimersByTime(299))
		expect(result.current).toBe(false)
		act(() => vi.advanceTimersByTime(1))
		expect(result.current).toBe(true)
	})

	it("hides the skeleton immediately when loading finishes", () => {
		vi.useFakeTimers()
		const { result, rerender } = renderHook(({ isLoading }) => useDelayedLoading(isLoading, 300), {
			initialProps: { isLoading: true },
		})
		act(() => vi.advanceTimersByTime(300))
		expect(result.current).toBe(true)

		rerender({ isLoading: false })
		expect(result.current).toBe(false)
	})

	it("does not flash the skeleton when loading finishes before the delay", () => {
		vi.useFakeTimers()
		const { result, rerender } = renderHook(({ isLoading }) => useDelayedLoading(isLoading, 300), {
			initialProps: { isLoading: true },
		})
		act(() => vi.advanceTimersByTime(100))
		rerender({ isLoading: false })
		act(() => vi.advanceTimersByTime(500))

		expect(result.current).toBe(false)
	})
})
