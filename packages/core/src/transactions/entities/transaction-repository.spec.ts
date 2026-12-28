import dayjs from "dayjs"
import { describe, expect, it, vi } from "vitest"
import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { TransactionType } from "../constants/transaction-type.constants"
import { Transaction } from "./transaction.model"
import { TransactionRepository } from "./transaction-repository"

const createMockExecutor = () => {
	return {
		find: vi.fn(),
		findOne: vi.fn(),
		save: vi.fn(),
		update: vi.fn(),
		upsert: vi.fn(),
		delete: vi.fn(),
		sum: vi.fn(),
	} satisfies DatabaseExecutor
}

describe("TransactionRepository", () => {
	it("returns an empty array without querying transaction_categories when no transactions are found", async () => {
		const source = createMockExecutor()
		source.find.mockResolvedValueOnce([])
		const repository = new TransactionRepository(source, Tables.TRANSACTIONS)

		const result = await repository.getMany()

		expect(result).toEqual([])
		expect(source.find).toHaveBeenCalledTimes(1)
		expect(source.find).toHaveBeenCalledWith({ table: Tables.TRANSACTIONS })
	})

	it("skips querying transaction_categories when all returned transactions have null ids", async () => {
		const source = createMockExecutor()
		const dueDate = dayjs("2026-12-10")
		const createDate = dayjs("2026-12-01")
		source.find.mockResolvedValueOnce([
			{
				id: null,
				description: "Mercado",
				amount: 250,
				type: TransactionType.EXPENSE,
				createDate,
				dueDate,
				paymentDate: null,
			},
		])
		const repository = new TransactionRepository(source, Tables.TRANSACTIONS)

		const result = await repository.getMany()

		expect(source.find).toHaveBeenCalledTimes(1)
		expect(result).toHaveLength(1)
		expect(result[0]).toBeInstanceOf(Transaction)
		expect(result[0].categoryIds).toEqual([])
	})

	it("attaches matching categoryIds when transactions have valid ids", async () => {
		const source = createMockExecutor()
		const dueDate = dayjs("2026-12-10")
		const createDate = dayjs("2026-12-01")
		source.find
			.mockResolvedValueOnce([
				{
					id: 1,
					description: "Mercado",
					amount: 250,
					type: TransactionType.EXPENSE,
					createDate,
					dueDate,
					paymentDate: null,
				},
				{
					id: 2,
					description: "Salário",
					amount: 5000,
					type: TransactionType.INCOME,
					createDate,
					dueDate,
					paymentDate: dueDate,
				},
			])
			.mockResolvedValueOnce([
				{ transactionId: 1, categoryId: 10 },
				{ transactionId: 1, categoryId: 11 },
				{ transactionId: 2, categoryId: 20 },
			])
		const repository = new TransactionRepository(source, Tables.TRANSACTIONS)

		const result = await repository.getMany()

		expect(source.find).toHaveBeenCalledTimes(2)
		expect(source.find).toHaveBeenNthCalledWith(2, {
			table: Tables.TRANSACTION_CATEGORIES,
			where: { transactionId: [1, 2] },
		})
		expect(result[0].categoryIds).toEqual([10, 11])
		expect(result[1].categoryIds).toEqual([20])
	})
})
