import { describe, expect, it, vi } from "vitest"
import { DatabaseExecutor } from "../interfaces/database-executor.interface"
import { TransactionRunner } from "../interfaces/transaction-runner.interface"
import { DatabaseUnitOfWork } from "./database-unit-of-work.service"

describe("DatabaseUnitOfWork", () => {
	it("runs work inside a transaction with a scope created from the transaction executor", async () => {
		const txExecutor = { find: vi.fn() } as unknown as DatabaseExecutor
		const transactionRunner: TransactionRunner = {
			runInTransaction: vi.fn(async (callback) => await callback(txExecutor)),
		}
		const scope = { marker: "scoped-services" }
		const createScope = vi.fn(() => scope)

		const unitOfWork = new DatabaseUnitOfWork(transactionRunner, createScope)
		const result = await unitOfWork.run(async (receivedScope) => {
			expect(receivedScope).toBe(scope)
			return "done"
		})

		expect(result).toBe("done")
		expect(transactionRunner.runInTransaction).toHaveBeenCalledTimes(1)
		expect(createScope).toHaveBeenCalledTimes(1)
		expect(createScope).toHaveBeenCalledWith(txExecutor)
	})

	it("propagates errors thrown inside the unit of work", async () => {
		const txExecutor = {} as DatabaseExecutor
		const transactionRunner: TransactionRunner = {
			runInTransaction: vi.fn(async (callback) => await callback(txExecutor)),
		}
		const unitOfWork = new DatabaseUnitOfWork(transactionRunner, () => ({}))
		const error = new Error("tx failed")

		await expect(
			unitOfWork.run(async () => {
				throw error
			})
		).rejects.toBe(error)
	})
})
