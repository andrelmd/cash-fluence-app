import { Dayjs } from "dayjs"
import type { Recurrence } from "../entities/recurrence.model"

type RecurrenceSchedule = Pick<Recurrence, "dueDate" | "nextExecutionDate">

export function getOccurrenceDueDate(month: Dayjs, dueDay: number): Dayjs {
	const lastDayOfMonth = month.daysInMonth()
	return month.startOf("month").date(Math.min(dueDay, lastDayOfMonth)).startOf("day")
}

export function getDueOccurrences(recurrence: RecurrenceSchedule, today: Dayjs): Dayjs[] {
	const firstExecutionDate = recurrence.nextExecutionDate.startOf("day")
	if (firstExecutionDate.isAfter(today.endOf("day"))) return []

	const lastMonth = today.startOf("month")
	const dueDay = recurrence.dueDate.date()
	const occurrences: Dayjs[] = []
	let month = firstExecutionDate.startOf("month")

	while (!month.isAfter(lastMonth)) {
		occurrences.push(getOccurrenceDueDate(month, dueDay))
		month = month.add(1, "month")
	}

	return occurrences
}

export function getNextExecutionDate(referenceDate: Dayjs): Dayjs {
	return referenceDate.startOf("month").add(1, "month")
}
