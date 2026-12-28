import dayjs from "dayjs"
import { describe, expect, it, vi } from "vitest"
import { Tables } from "../database/constants/tables.constants"
import { DatabaseAdapter } from "../database/interfaces/database-adapter.interface"
import { DatabaseExecutor } from "../database/interfaces/database-executor.interface"
import { Logger } from "../logger/interfaces/logger.interface"
import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"
import { createCoreServices } from "./create-core-services.helper"

describe("createCoreServices", () => {
	const createAdapterAndTx = () => {
		const txExecutor: DatabaseExecutor = {
			find: vi.fn(),
			findOne: vi.fn(),
			sum: vi.fn(),
			save: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
			upsert: vi.fn(),
		}

		const databaseAdapter: DatabaseAdapter = {
			init: vi.fn(),
			close: vi.fn(),
			find: vi.fn(),
			findOne: vi.fn(),
			sum: vi.fn(),
			save: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
			upsert: vi.fn(),
			runInTransaction: vi.fn(async (callback) => callback(txExecutor)),
		}

		const logger: Logger = {
			info: vi.fn(),
			error: vi.fn(),
		}

		return { databaseAdapter, txExecutor, logger }
	}

	it("wires all core services around the provided databaseAdapter and logger", async () => {
		const { databaseAdapter, logger } = createAdapterAndTx()
		const services = createCoreServices({ databaseAdapter, logger })

		expect(services.logger).toBe(logger)
		expect(services.databaseService).toBeDefined()
		expect(services.categoryService).toBeDefined()
		expect(services.transactionsService).toBeDefined()
		expect(services.planningsService).toBeDefined()
		expect(services.recurrencesService).toBeDefined()
		expect(services.recurrenceProcessor).toBeDefined()
		expect(services.lockService).toBeDefined()
		expect(services.backupService).toBeDefined()

		await services.databaseService.init()
		expect(databaseAdapter.init).toHaveBeenCalledTimes(1)
	})

	it("uses the injected generateId for installment transactions", async () => {
		const { databaseAdapter, logger } = createAdapterAndTx()
		const generateId = vi.fn(() => "custom-installment-id")

		vi.mocked(databaseAdapter.save).mockResolvedValue({ rowsAffected: 1, lastInsertId: 10 })
		vi.mocked(databaseAdapter.findOne).mockResolvedValue(
			new Transaction({
				id: 10,
				description: "Notebook",
				amount: 1000,
				type: TransactionType.EXPENSE,
				createDate: dayjs("2026-01-01"),
				dueDate: dayjs("2026-01-10"),
				paymentDate: null,
				installments: 2,
				currentInstallment: 1,
				installmentCode: "custom-installment-id",
				categoryIds: [],
			})
		)
		vi.mocked(databaseAdapter.find).mockResolvedValue([])

		const services = createCoreServices({ databaseAdapter, logger, generateId })

		await services.transactionsService.saveInInstallments(
			new Transaction({
				description: "Notebook",
				amount: 1000,
				type: TransactionType.EXPENSE,
				createDate: dayjs("2026-01-01"),
				dueDate: dayjs("2026-01-10"),
				installments: 2,
				currentInstallment: 1,
				categoryIds: [],
			})
		)

		expect(generateId).toHaveBeenCalledTimes(1)
		expect(databaseAdapter.save).toHaveBeenCalledWith(
			expect.objectContaining({
				table: Tables.TRANSACTIONS,
				data: expect.objectContaining({ installmentCode: "custom-installment-id" }),
			})
		)
	})

	it("executes recurrence writes against the transaction executor inside RecurrenceProcessor", async () => {
		const { databaseAdapter, txExecutor, logger } = createAdapterAndTx()
		const fixedNow = () => dayjs("2026-03-15T10:30:00")

		vi.mocked(databaseAdapter.find)
			.mockResolvedValueOnce([
				{
					id: 1,
					description: "Aluguel",
					amount: 1500,
					type: TransactionType.EXPENSE,
					createDate: dayjs("2025-01-01"),
					dueDate: dayjs("2025-01-31"),
					nextExecutionDate: dayjs("2026-03-01"),
				},
			])
			.mockResolvedValueOnce([{ recurrenceId: 1, categoryId: 5 }])

		vi.mocked(txExecutor.save).mockResolvedValue({ rowsAffected: 1, lastInsertId: 99 })
		vi.mocked(txExecutor.findOne).mockResolvedValue({
			id: 99,
			description: "Aluguel",
			amount: 1500,
			type: TransactionType.EXPENSE,
			createDate: dayjs("2026-03-15"),
			dueDate: dayjs("2026-03-31"),
			paymentDate: null,
		})
		vi.mocked(txExecutor.find).mockResolvedValue([])
		vi.mocked(txExecutor.update).mockResolvedValue({ rowsAffected: 1, lastInsertId: 0 })

		const services = createCoreServices({ databaseAdapter, logger, now: fixedNow })
		await services.recurrenceProcessor.processRecurrences()

		expect(databaseAdapter.runInTransaction).toHaveBeenCalledTimes(1)
		expect(txExecutor.save).toHaveBeenCalled()
		expect(txExecutor.update).toHaveBeenCalledWith(
			expect.objectContaining({
				table: Tables.RECURRENCES,
				where: { id: 1 },
			})
		)
		expect(databaseAdapter.save).not.toHaveBeenCalled()
		expect(databaseAdapter.update).not.toHaveBeenCalled()
	})
})
