import dayjs from "dayjs"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { Transaction } from "../../transactions/entities/transaction.model"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { TransactionRunner } from "../../database/interfaces/transaction-runner.interface"
import { Recurrence } from "../entities/recurrence.model"
import { RecurrenceProcessor } from "./recurrence-processor.service"
import { RecurrencesService } from "./recurrences.service"
import { TransactionsService } from "../../transactions/services/transactions.service"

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

const today = dayjs("2026-03-15T10:30:00")

const createRecurrence = (overrides: Partial<ConstructorParameters<typeof Recurrence>[0]> = {}) =>
	new Recurrence({
		amount: 1500,
		categoryIds: [1, 2],
		description: "Aluguel",
		dueDate: dayjs("2025-01-31"),
		nextExecutionDate: dayjs("2026-01-01"),
		type: TransactionType.EXPENSE,
		id: 1,
		...overrides,
	})

describe("RecurrenceProcessor", () => {
	const createProcessor = () => {
		const recurrencesService = {
			getMany: vi.fn(),
			updateNextExecutionDate: vi.fn(),
		}
		const transactionsService = {
			save: vi.fn(),
		}
		const transactionRunner: TransactionRunner = {
			runInTransaction: vi.fn(async (callback) => await callback()),
		}

		const processor = new RecurrenceProcessor(
			recurrencesService as unknown as RecurrencesService,
			transactionsService as unknown as TransactionsService,
			transactionRunner,
			() => today
		)

		return { processor, recurrencesService, transactionsService, transactionRunner }
	}

	beforeEach(() => {
		mocks.loggerInfo.mockReset()
		mocks.loggerError.mockReset()
	})

	it("creates one transaction for every overdue month and advances the recurrence once", async () => {
		const { processor, recurrencesService, transactionsService, transactionRunner } = createProcessor()
		recurrencesService.getMany.mockResolvedValueOnce([createRecurrence()])
		transactionsService.save.mockResolvedValue(undefined)
		recurrencesService.updateNextExecutionDate.mockResolvedValue(undefined)

		await processor.processRecurrences()

		expect(recurrencesService.getMany).toHaveBeenCalledTimes(1)
		const query = recurrencesService.getMany.mock.calls[0][0]
		expect(query.where.nextExecutionDate.operator).toBe("<=")
		expect(query.where.nextExecutionDate.value.format("YYYY-MM-DD HH:mm:ss.SSS")).toBe("2026-03-15 23:59:59.999")

		const savedTransactions = transactionsService.save.mock.calls.map(([transaction]) => transaction as Transaction)
		expect(savedTransactions.map((transaction) => transaction.dueDate.format("YYYY-MM-DD"))).toEqual([
			"2026-01-31",
			"2026-02-28",
			"2026-03-31",
		])
		expect(savedTransactions[0].createDate.format("YYYY-MM-DD HH:mm:ss.SSS")).toBe("2026-03-15 00:00:00.000")
		expect(savedTransactions[0].amount).toBe(1500)
		expect(savedTransactions[0].categoryIds).toEqual([1, 2])
		expect(savedTransactions[0].description).toBe("Aluguel")
		expect(savedTransactions[0].type).toBe(TransactionType.EXPENSE)
		expect(savedTransactions[0].paymentDate).toBeNull()

		expect(recurrencesService.updateNextExecutionDate).toHaveBeenCalledTimes(1)
		expect(recurrencesService.updateNextExecutionDate.mock.calls[0][0]).toBe(1)
		expect(recurrencesService.updateNextExecutionDate.mock.calls[0][1].format("YYYY-MM-DD")).toBe("2026-04-01")
		expect(transactionRunner.runInTransaction).toHaveBeenCalledTimes(1)
	})

	it("does not create transactions when the recurrence has no due occurrence", async () => {
		const { processor, recurrencesService, transactionsService, transactionRunner } = createProcessor()
		recurrencesService.getMany.mockResolvedValueOnce([createRecurrence({ nextExecutionDate: dayjs("2026-04-01") })])

		await processor.processRecurrences()

		expect(transactionsService.save).not.toHaveBeenCalled()
		expect(recurrencesService.updateNextExecutionDate).not.toHaveBeenCalled()
		expect(transactionRunner.runInTransaction).not.toHaveBeenCalled()
	})

	it("skips recurrences without id and keeps processing the remaining ones", async () => {
		const { processor, recurrencesService, transactionsService } = createProcessor()
		const invalidRecurrence = { ...createRecurrence(), id: null } as Recurrence
		recurrencesService.getMany.mockResolvedValueOnce([invalidRecurrence, createRecurrence({ id: 2 })])
		transactionsService.save.mockResolvedValue(undefined)
		recurrencesService.updateNextExecutionDate.mockResolvedValue(undefined)

		await processor.processRecurrences()

		expect(mocks.loggerError).toHaveBeenCalledTimes(1)
		expect(transactionsService.save).toHaveBeenCalledTimes(3)
		expect(recurrencesService.updateNextExecutionDate).toHaveBeenCalledTimes(1)
		expect(recurrencesService.updateNextExecutionDate.mock.calls[0][0]).toBe(2)
	})

	it("propagates failures and does not advance the recurrence", async () => {
		const { processor, recurrencesService, transactionsService } = createProcessor()
		const error = new Error("save failed")
		recurrencesService.getMany.mockResolvedValueOnce([createRecurrence()])
		transactionsService.save.mockRejectedValueOnce(error)

		await expect(processor.processRecurrences()).rejects.toBe(error)
		expect(recurrencesService.updateNextExecutionDate).not.toHaveBeenCalled()
	})
})
