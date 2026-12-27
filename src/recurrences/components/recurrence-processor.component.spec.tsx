import { render, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { RecurrenceProcessor } from "./recurrence-processor.component"

const mocks = vi.hoisted(() => ({
	acquireLock: vi.fn(),
	releaseLock: vi.fn(),
	processRecurrences: vi.fn(),
	toastPromise: vi.fn(),
	loggerInfo: vi.fn(),
	loggerError: vi.fn(),
}))

vi.mock("../../lock/services/lock-service-impl", () => ({
	lockService: {
		acquireLock: mocks.acquireLock,
		releaseLock: mocks.releaseLock,
	},
}))

vi.mock("../services/recurrence-processor-service-impl", () => ({
	recurrenceProcessor: {
		processRecurrences: mocks.processRecurrences,
	},
}))

vi.mock("sonner", () => ({
	toast: {
		promise: mocks.toastPromise,
	},
}))

vi.mock("../../logger/logger.service", () => ({
	Logger: {
		info: mocks.loggerInfo,
		error: mocks.loggerError,
	},
}))

describe("RecurrenceProcessor component", () => {
	beforeEach(() => {
		mocks.acquireLock.mockReset().mockResolvedValue(true)
		mocks.releaseLock.mockReset().mockResolvedValue(undefined)
		mocks.processRecurrences.mockReset().mockResolvedValue(undefined)
		mocks.toastPromise.mockReset()
		mocks.loggerInfo.mockReset()
		mocks.loggerError.mockReset()
	})

	it("acquires the lock, processes recurrences and keeps the lock on success", async () => {
		render(<RecurrenceProcessor />)

		await waitFor(() => expect(mocks.toastPromise).toHaveBeenCalledTimes(1))
		expect(mocks.acquireLock).toHaveBeenCalledWith("recurrence_processor")
		expect(mocks.processRecurrences).toHaveBeenCalledTimes(1)
		expect(mocks.releaseLock).not.toHaveBeenCalled()
	})

	it("skips processing when another instance already holds the lock", async () => {
		mocks.acquireLock.mockResolvedValueOnce(false)

		render(<RecurrenceProcessor />)

		await waitFor(() => expect(mocks.loggerInfo).toHaveBeenCalled())
		expect(mocks.processRecurrences).not.toHaveBeenCalled()
		expect(mocks.toastPromise).not.toHaveBeenCalled()
		expect(mocks.releaseLock).not.toHaveBeenCalled()
	})

	it("releases the lock and logs when recurrence processing fails", async () => {
		const error = new Error("processing failed")
		mocks.processRecurrences.mockRejectedValueOnce(error)

		render(<RecurrenceProcessor />)

		await waitFor(() => expect(mocks.releaseLock).toHaveBeenCalledWith("recurrence_processor"))
		expect(mocks.loggerError).toHaveBeenCalledWith("Erro ao processar recorrências", error)
	})
})
