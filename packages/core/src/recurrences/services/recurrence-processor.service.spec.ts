import dayjs from "dayjs"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { UnitOfWork } from "../../database/interfaces/unit-of-work.interface"
import { Logger } from "../../logger/interfaces/logger.interface"
import { RecurrenceTransactionalScope } from "../../services/core-services.interface"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Transaction } from "../../transactions/entities/transaction.model"
import { TransactionsService } from "../../transactions/services/transactions.service"
import { Recurrence } from "../entities/recurrence.model"
import { RecurrenceProcessor } from "./recurrence-processor.service"
import { RecurrencesService } from "./recurrences.service"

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
	let logger: Logger

	const createProcessor = () => {
		const readRecurrencesService = {
			getMany: vi.fn(),
			updateNextExecutionDate: vi.fn(),
		}
		const txTransactionsService = {
			save: vi.fn(),
		}
		const txRecurrencesService = {
			updateNextExecutionDate: vi.fn(),
		}
		const unitOfWork: UnitOfWork<RecurrenceTransactionalScope> = {
			run: vi.fn(async (work) =>
				work({
					transactionsService: txTransactionsService as unknown as TransactionsService,
					recurrencesService: txRecurrencesService as unknown as RecurrencesService,
				})
			),
		}

		const processor = new RecurrenceProcessor(
			readRecurrencesService as unknown as RecurrencesService,
			unitOfWork,
			logger,
			() => today
		)

		return {
			processor,
			readRecurrencesService,
			txTransactionsService,
			txRecurrencesService,
			unitOfWork,
		}
	}

	beforeEach(() => {
		logger = {
			info: vi.fn(),
			error: vi.fn(),
		}
	})

	it("creates one transaction for every overdue month inside unitOfWork and advances the recurrence once", async () => {
		const { processor, readRecurrencesService, txTransactionsService, txRecurrencesService, unitOfWork } =
			createProcessor()
		readRecurrencesService.getMany.mockResolvedValueOnce([createRecurrence()])
		txTransactionsService.save.mockResolvedValue(undefined)
		txRecurrencesService.updateNextExecutionDate.mockResolvedValue(undefined)

		await processor.processRecurrences()

		expect(readRecurrencesService.getMany).toHaveBeenCalledTimes(1)
		const query = readRecurrencesService.getMany.mock.calls[0][0]
		expect(query.where.nextExecutionDate.operator).toBe("<=")
		expect(query.where.nextExecutionDate.value.format("YYYY-MM-DD HH:mm:ss.SSS")).toBe("2026-03-15 23:59:59.999")

		const savedTransactions = txTransactionsService.save.mock.calls.map(
			([transaction]) => transaction as Transaction
		)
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

		expect(txRecurrencesService.updateNextExecutionDate).toHaveBeenCalledTimes(1)
		expect(txRecurrencesService.updateNextExecutionDate.mock.calls[0][0]).toBe(1)
		expect(txRecurrencesService.updateNextExecutionDate.mock.calls[0][1].format("YYYY-MM-DD")).toBe("2026-04-01")
		expect(readRecurrencesService.updateNextExecutionDate).not.toHaveBeenCalled()
		expect(unitOfWork.run).toHaveBeenCalledTimes(1)
	})

	it("does not create transactions when the recurrence has no due occurrence", async () => {
		const { processor, readRecurrencesService, txTransactionsService, txRecurrencesService, unitOfWork } =
			createProcessor()
		readRecurrencesService.getMany.mockResolvedValueOnce([
			createRecurrence({ nextExecutionDate: dayjs("2026-04-01") }),
		])

		await processor.processRecurrences()

		expect(txTransactionsService.save).not.toHaveBeenCalled()
		expect(txRecurrencesService.updateNextExecutionDate).not.toHaveBeenCalled()
		expect(unitOfWork.run).not.toHaveBeenCalled()
	})

	it("skips recurrences without id, logs error via injected logger, and keeps processing", async () => {
		const { processor, readRecurrencesService, txTransactionsService, txRecurrencesService } = createProcessor()
		const invalidRecurrence = { ...createRecurrence(), id: null } as Recurrence
		readRecurrencesService.getMany.mockResolvedValueOnce([invalidRecurrence, createRecurrence({ id: 2 })])
		txTransactionsService.save.mockResolvedValue(undefined)
		txRecurrencesService.updateNextExecutionDate.mockResolvedValue(undefined)

		await processor.processRecurrences()

		expect(logger.error).toHaveBeenCalledTimes(1)
		expect(logger.error).toHaveBeenCalledWith("Recurrence id is null")
		expect(txTransactionsService.save).toHaveBeenCalledTimes(3)
		expect(txRecurrencesService.updateNextExecutionDate).toHaveBeenCalledTimes(1)
		expect(txRecurrencesService.updateNextExecutionDate.mock.calls[0][0]).toBe(2)
	})

	it("propagates failures and does not advance the recurrence", async () => {
		const { processor, readRecurrencesService, txTransactionsService, txRecurrencesService } = createProcessor()
		const error = new Error("save failed")
		readRecurrencesService.getMany.mockResolvedValueOnce([createRecurrence()])
		txTransactionsService.save.mockRejectedValueOnce(error)

		await expect(processor.processRecurrences()).rejects.toBe(error)
		expect(txRecurrencesService.updateNextExecutionDate).not.toHaveBeenCalled()
	})
})
