import dayjs from "dayjs"
import { describe, expect, it, vi } from "vitest"
import { RecurrenceRepository } from "../entities/recurrence-repository"
import { RecurrencesService } from "./recurrences.service"

describe("RecurrencesService", () => {
	it("updates only the next execution date without refetching or rewriting categories", async () => {
		const repository = {
			update: vi.fn().mockResolvedValue({ rowsAffected: 1, lastInsertId: 0 }),
			getOne: vi.fn(),
		}
		const service = new RecurrencesService(repository as unknown as RecurrenceRepository)
		const nextExecutionDate = dayjs("2026-04-01")

		await service.updateNextExecutionDate(7, nextExecutionDate)

		expect(repository.update).toHaveBeenCalledWith({
			data: { nextExecutionDate },
			where: { id: 7 },
		})
		expect(repository.getOne).not.toHaveBeenCalled()
	})
})
