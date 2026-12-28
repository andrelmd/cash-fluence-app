import dayjs from "dayjs"
import { describe, expect, it, vi } from "vitest"
import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Recurrence } from "./recurrence.model"
import { RecurrenceRepository } from "./recurrence-repository"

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

describe("RecurrenceRepository", () => {
	it("returns an empty array without querying recurrence_categories when no recurrences are found", async () => {
		const source = createMockExecutor()
		source.find.mockResolvedValueOnce([])
		const repository = new RecurrenceRepository(source, Tables.RECURRENCES)

		const result = await repository.getMany()

		expect(result).toEqual([])
		expect(source.find).toHaveBeenCalledTimes(1)
		expect(source.find).toHaveBeenCalledWith({ table: Tables.RECURRENCES })
	})

	it("skips querying recurrence_categories when all returned recurrences have null ids", async () => {
		const source = createMockExecutor()
		const dueDate = dayjs("2026-12-10")
		const createDate = dayjs("2026-12-01")
		const nextExecutionDate = dayjs("2027-01-10")
		source.find.mockResolvedValueOnce([
			{
				id: null,
				description: "Aluguel",
				amount: 1500,
				type: TransactionType.EXPENSE,
				createDate,
				dueDate,
				nextExecutionDate,
			},
		])
		const repository = new RecurrenceRepository(source, Tables.RECURRENCES)

		const result = await repository.getMany()

		expect(source.find).toHaveBeenCalledTimes(1)
		expect(result).toHaveLength(1)
		expect(result[0]).toBeInstanceOf(Recurrence)
		expect(result[0].categoryIds).toEqual([])
	})

	it("attaches matching categoryIds when recurrences have valid ids", async () => {
		const source = createMockExecutor()
		const dueDate = dayjs("2026-12-10")
		const createDate = dayjs("2026-12-01")
		const nextExecutionDate = dayjs("2027-01-10")
		source.find
			.mockResolvedValueOnce([
				{
					id: 1,
					description: "Aluguel",
					amount: 1500,
					type: TransactionType.EXPENSE,
					createDate,
					dueDate,
					nextExecutionDate,
				},
				{
					id: 2,
					description: "Salário",
					amount: 5000,
					type: TransactionType.INCOME,
					createDate,
					dueDate,
					nextExecutionDate,
				},
			])
			.mockResolvedValueOnce([
				{ recurrenceId: 1, categoryId: 10 },
				{ recurrenceId: 1, categoryId: 11 },
				{ recurrenceId: 2, categoryId: 20 },
			])
		const repository = new RecurrenceRepository(source, Tables.RECURRENCES)

		const result = await repository.getMany()

		expect(source.find).toHaveBeenCalledTimes(2)
		expect(source.find).toHaveBeenNthCalledWith(2, {
			table: Tables.RECURRENCE_CATEGORIES,
			where: { recurrenceId: [1, 2] },
		})
		expect(result[0].categoryIds).toEqual([10, 11])
		expect(result[1].categoryIds).toEqual([20])
	})
})
