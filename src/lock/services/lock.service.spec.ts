import dayjs from "dayjs"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SqlOperators } from "../../database/constants/sql-operators.constants"
import { LockRepository } from "../entities/lock-repository"
import { LockService } from "./lock.service"

const mocks = vi.hoisted(() => ({
	loggerInfo: vi.fn(),
	loggerError: vi.fn(),
}))

vi.mock("../../logger/logger.service", () => ({
	Logger: {
		info: mocks.loggerInfo,
		error: mocks.loggerError,
	},
}))

describe("LockService", () => {
	const now = dayjs("2026-03-15T10:30:00")

	const createService = () => {
		const repository = {
			upsert: vi.fn(),
			delete: vi.fn(),
		}
		const service = new LockService(repository as unknown as LockRepository, () => now)
		return { service, repository }
	}

	beforeEach(() => {
		mocks.loggerInfo.mockReset()
		mocks.loggerError.mockReset()
	})

	it("acquires the lock until the end of the day when no valid lock exists", async () => {
		const { service, repository } = createService()
		repository.upsert.mockResolvedValueOnce({ rowsAffected: 1, lastInsertId: 0 })

		await expect(service.acquireLock("recurrence_processor")).resolves.toBe(true)

		const options = repository.upsert.mock.calls[0][0]
		expect(options.conflictTarget).toEqual(["key"])
		expect(options.data.key).toBe("recurrence_processor")
		expect(options.data.expiresAt.format("YYYY-MM-DD HH:mm:ss.SSS")).toBe("2026-03-15 23:59:59.999")
		expect(options.where.expiresAt.operator).toBe(SqlOperators.LESS_THAN)
	})

	it("does not acquire the lock when it is still valid for today", async () => {
		const { service, repository } = createService()
		repository.upsert.mockResolvedValueOnce({ rowsAffected: 0, lastInsertId: 0 })

		await expect(service.acquireLock("recurrence_processor")).resolves.toBe(false)
	})

	it("releases the lock by its key", async () => {
		const { service, repository } = createService()
		repository.delete.mockResolvedValueOnce(undefined)

		await service.releaseLock("recurrence_processor")

		expect(repository.delete).toHaveBeenCalledWith({ where: { key: "recurrence_processor" } })
	})
})
