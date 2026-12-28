import dayjs from "dayjs"
import { describe, expect, it, vi } from "vitest"
import { TransactionType } from "../constants/transaction-type.constants"
import { TransactionRepository } from "../entities/transaction-repository"
import { Transaction } from "../entities/transaction.model"
import { TransactionsService } from "./transactions.service"

describe("TransactionsService", () => {
	it("uses the injected IdGenerator when saving installments", async () => {
		const repository = {
			save: vi.fn().mockResolvedValue({ rowsAffected: 1, lastInsertId: 1 }),
			getOne: vi.fn().mockResolvedValue(
				new Transaction({
					id: 1,
					description: "Curso",
					amount: 200,
					type: TransactionType.EXPENSE,
					createDate: dayjs("2026-01-01"),
					dueDate: dayjs("2026-01-10"),
					installments: 2,
					currentInstallment: 1,
					installmentCode: "generated-code-123",
				})
			),
		}
		const generateId = vi.fn(() => "generated-code-123")
		const service = new TransactionsService(repository as unknown as TransactionRepository, generateId)

		const saved = await service.saveInInstallments(
			new Transaction({
				description: "Curso",
				amount: 200,
				type: TransactionType.EXPENSE,
				createDate: dayjs("2026-01-01"),
				dueDate: dayjs("2026-01-10"),
				installments: 2,
				currentInstallment: 1,
			})
		)

		expect(generateId).toHaveBeenCalledTimes(1)
		expect(saved).toHaveLength(2)
		expect(repository.save).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				data: expect.objectContaining({
					currentInstallment: 1,
					installmentCode: "generated-code-123",
				}),
			})
		)
		expect(repository.save).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				data: expect.objectContaining({
					currentInstallment: 2,
					installmentCode: "generated-code-123",
				}),
			})
		)
	})
})
