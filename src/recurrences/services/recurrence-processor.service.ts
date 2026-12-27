import dayjs, { Dayjs } from "dayjs"
import { TransactionRunner } from "../../database/interfaces/transaction-runner.interface"
import { LessThanOrEqual } from "../../database/operators/query-operators.helper"
import { Logger } from "../../logger/logger.service"
import { Transaction } from "../../transactions/entities/transaction.model"
import { TransactionsService } from "../../transactions/services/transactions.service"
import { Recurrence } from "../entities/recurrence.model"
import { getDueOccurrences, getNextExecutionDate } from "../helpers/recurrence-schedule.helper"
import { RecurrencesService } from "./recurrences.service"

export class RecurrenceProcessor {
	constructor(
		private readonly recurrencesService: RecurrencesService,
		private readonly transactionsService: TransactionsService,
		private readonly transactionRunner: TransactionRunner,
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
				Logger.error("Recurrence id is null")
				continue
			}

			const dueDates = getDueOccurrences(recurrence, now)
			if (dueDates.length === 0) continue

			await this.transactionRunner.runInTransaction(() =>
				this.processRecurrence(recurrence, recurrenceId, dueDates, now)
			)
		}
	}

	private async processRecurrence(
		recurrence: Recurrence,
		recurrenceId: number,
		dueDates: Dayjs[],
		now: Dayjs
	): Promise<void> {
		for (const dueDate of dueDates) {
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
			})
			await this.transactionsService.save(transaction)
		}

		await this.recurrencesService.updateNextExecutionDate(recurrenceId, getNextExecutionDate(now))
	}
}
