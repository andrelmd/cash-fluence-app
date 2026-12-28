import dayjs, { Dayjs } from "dayjs"
import { UnitOfWork } from "../../database/interfaces/unit-of-work.interface"
import { LessThanOrEqual } from "../../database/operators/query-operators.helper"
import { Logger } from "../../logger/interfaces/logger.interface"
import { RecurrenceTransactionalScope } from "../../services/core-services.interface"
import { Transaction } from "../../transactions/entities/transaction.model"
import { Recurrence } from "../entities/recurrence.model"
import { getDueOccurrences, getNextExecutionDate } from "../helpers/recurrence-schedule.helper"
import { RecurrencesService } from "./recurrences.service"

export class RecurrenceProcessor {
	constructor(
		private readonly recurrencesService: RecurrencesService,
		private readonly unitOfWork: UnitOfWork<RecurrenceTransactionalScope>,
		private readonly logger: Logger,
		private readonly now: () => Dayjs = dayjs
	) {}

	async processRecurrences(): Promise<void> {
		const now = this.now()
		const recurrences = await this.recurrencesService.getMany({
			where: { nextExecutionDate: LessThanOrEqual(now.endOf("day")) },
		})

		for (const recurrence of recurrences) {
			const recurrenceId = recurrence.id
			if (recurrenceId === null) {
				this.logger.error("Recurrence id is null")
				continue
			}

			const dueDates = getDueOccurrences(recurrence, now)
			if (dueDates.length === 0) continue

			await this.unitOfWork.run((scope) => this.processRecurrence(scope, recurrence, recurrenceId, dueDates, now))
		}
	}

	private async processRecurrence(
		scope: RecurrenceTransactionalScope,
		recurrence: Recurrence,
		recurrenceId: number,
		dueDates: Dayjs[],
		now: Dayjs
	): Promise<void> {
		for (const dueDate of dueDates) {
			const syncId = recurrence.syncId ? `rec:${recurrence.syncId}:${dueDate.format("YYYY-MM")}` : undefined
			if (syncId) {
				const existing = await scope.transactionsService.getOne({ where: { syncId } })
				if (existing) {
					continue
				}
			}

			const transaction = new Transaction({
				amount: recurrence.amount,
				categoryIds: recurrence.categoryIds,
				createDate: now.startOf("day"),
				description: recurrence.description,
				dueDate,
				type: recurrence.type,
				currentInstallment: null,
				installments: null,
				paymentDate: null,
				id: null,
				createdBy: recurrence.createdBy ?? null,
				syncId,
			})
			await scope.transactionsService.save(transaction)
		}

		await scope.recurrencesService.updateNextExecutionDate(recurrenceId, getNextExecutionDate(now))
	}
}
