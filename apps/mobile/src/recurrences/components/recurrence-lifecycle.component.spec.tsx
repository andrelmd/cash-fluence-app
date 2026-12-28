import { CoreServices, RECURRENCE_PROCESSOR_LOCK_KEY } from "@cash-fluence/core"
import { CoreServicesProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, render, waitFor } from "@testing-library/react-native"
import { AppState, type AppStateStatus } from "react-native"
import { RecurrenceLifecycle } from "./recurrence-lifecycle.component"

const mockAcquireLock = jest.fn()
const mockReleaseLock = jest.fn()
const mockProcessRecurrences = jest.fn()
const mockLoggerInfo = jest.fn()
const mockLoggerError = jest.fn()

const mockCoreServices = {
	lockService: {
		acquireLock: mockAcquireLock,
		releaseLock: mockReleaseLock,
	},
	recurrenceProcessor: {
		processRecurrences: mockProcessRecurrences,
	},
	logger: {
		info: mockLoggerInfo,
		error: mockLoggerError,
	},
} as unknown as CoreServices

type AppStateListener = (state: AppStateStatus) => void

describe("RecurrenceLifecycle", () => {
	let appStateListeners: AppStateListener[]
	let removeSubscription: jest.Mock
	let addEventListenerSpy: jest.SpyInstance

	beforeEach(() => {
		appStateListeners = []
		removeSubscription = jest.fn()
		addEventListenerSpy = jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
			appStateListeners.push(listener)
			return { remove: removeSubscription } as unknown as ReturnType<typeof AppState.addEventListener>
		})

		mockAcquireLock.mockReset().mockResolvedValue(true)
		mockReleaseLock.mockReset().mockResolvedValue(undefined)
		mockProcessRecurrences.mockReset().mockResolvedValue(undefined)
		mockLoggerInfo.mockReset()
		mockLoggerError.mockReset()
	})

	afterEach(() => {
		addEventListenerSpy.mockRestore()
	})

	const renderLifecycle = async () => {
		const queryClient = new QueryClient({
			defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
		})
		const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries").mockResolvedValue(undefined)

		const view = await render(
			<CoreServicesProvider services={mockCoreServices}>
				<QueryClientProvider client={queryClient}>
					<RecurrenceLifecycle />
				</QueryClientProvider>
			</CoreServicesProvider>
		)

		return { ...view, invalidateSpy }
	}

	it("acquires the lock, processes recurrences, and invalidates queries on mount", async () => {
		const { invalidateSpy } = await renderLifecycle()

		await waitFor(() => expect(invalidateSpy).toHaveBeenCalledTimes(1))
		expect(mockAcquireLock).toHaveBeenCalledWith(RECURRENCE_PROCESSOR_LOCK_KEY)
		expect(mockProcessRecurrences).toHaveBeenCalledTimes(1)
		expect(mockReleaseLock).not.toHaveBeenCalled()
	})

	it("skips processing and query invalidation when the lock is already held", async () => {
		mockAcquireLock.mockResolvedValueOnce(false)
		const { invalidateSpy } = await renderLifecycle()

		await waitFor(() => expect(mockLoggerInfo).toHaveBeenCalled())
		expect(mockProcessRecurrences).not.toHaveBeenCalled()
		expect(invalidateSpy).not.toHaveBeenCalled()
		expect(mockReleaseLock).not.toHaveBeenCalled()
	})

	it("releases the lock and logs error when processRecurrences fails", async () => {
		const error = new Error("falha no processamento")
		mockProcessRecurrences.mockRejectedValueOnce(error)
		const { invalidateSpy } = await renderLifecycle()

		await waitFor(() => expect(mockReleaseLock).toHaveBeenCalledWith(RECURRENCE_PROCESSOR_LOCK_KEY))
		expect(mockLoggerError).toHaveBeenCalledWith("Erro ao processar recorrências", error)
		expect(invalidateSpy).not.toHaveBeenCalled()
	})

	it("re-runs recurrence processing when AppState changes to active and cleans up on unmount", async () => {
		const { invalidateSpy, unmount } = await renderLifecycle()

		await waitFor(() => expect(invalidateSpy).toHaveBeenCalledTimes(1))
		expect(appStateListeners).toHaveLength(1)

		await act(async () => {
			appStateListeners[0]("background")
		})
		expect(mockAcquireLock).toHaveBeenCalledTimes(1)

		await act(async () => {
			appStateListeners[0]("active")
		})
		await waitFor(() => expect(mockAcquireLock).toHaveBeenCalledTimes(2))
		expect(mockProcessRecurrences).toHaveBeenCalledTimes(2)
		expect(invalidateSpy).toHaveBeenCalledTimes(2)

		await unmount()
		expect(removeSubscription).toHaveBeenCalledTimes(1)
	})

	it("guards against concurrent invocations while a run is still in progress", async () => {
		let releaseFirstRun: () => void = () => undefined
		mockProcessRecurrences.mockImplementationOnce(
			() =>
				new Promise<void>((resolve) => {
					releaseFirstRun = resolve
				})
		)

		const { invalidateSpy } = await renderLifecycle()
		await waitFor(() => expect(mockProcessRecurrences).toHaveBeenCalledTimes(1))

		await act(async () => {
			appStateListeners[0]("active")
		})
		expect(mockAcquireLock).toHaveBeenCalledTimes(1)

		await act(async () => {
			releaseFirstRun()
		})
		await waitFor(() => expect(invalidateSpy).toHaveBeenCalledTimes(1))

		await act(async () => {
			appStateListeners[0]("active")
		})
		await waitFor(() => expect(mockAcquireLock).toHaveBeenCalledTimes(2))
	})
})
