import dayjs from "dayjs"
import { describe, expect, it } from "vitest"
import { getDueOccurrences, getNextExecutionDate, getOccurrenceDueDate } from "./recurrence-schedule.helper"

describe("recurrence schedule helper", () => {
	describe("getOccurrenceDueDate", () => {
		it("clamps the due day to the last day of a shorter month", () => {
			const dueDate = getOccurrenceDueDate(dayjs("2026-02-10T15:30:00"), 31)

			expect(dueDate.format("YYYY-MM-DD HH:mm:ss.SSS")).toBe("2026-02-28 00:00:00.000")
		})

		it("uses february 29 in leap years when the due day is 31", () => {
			const dueDate = getOccurrenceDueDate(dayjs("2028-02-01"), 31)

			expect(dueDate.format("YYYY-MM-DD")).toBe("2028-02-29")
		})

		it("keeps the due day when it exists in the month", () => {
			const dueDate = getOccurrenceDueDate(dayjs("2026-03-01"), 15)

			expect(dueDate.format("YYYY-MM-DD")).toBe("2026-03-15")
		})
	})

	describe("getDueOccurrences", () => {
		const recurrence = {
			dueDate: dayjs("2025-01-31"),
			nextExecutionDate: dayjs("2026-01-01"),
		}

		it("returns one occurrence for every month between next execution and today", () => {
			const occurrences = getDueOccurrences(recurrence, dayjs("2026-03-15"))

			expect(occurrences.map((occurrence) => occurrence.format("YYYY-MM-DD"))).toEqual([
				"2026-01-31",
				"2026-02-28",
				"2026-03-31",
			])
		})

		it("returns nothing when next execution is after today", () => {
			const occurrences = getDueOccurrences(
				{ ...recurrence, nextExecutionDate: dayjs("2026-04-01") },
				dayjs("2026-03-15")
			)

			expect(occurrences).toEqual([])
		})

		it("returns nothing when the next execution day has not arrived yet", () => {
			const occurrences = getDueOccurrences(
				{ ...recurrence, nextExecutionDate: dayjs("2026-03-15") },
				dayjs("2026-03-10")
			)

			expect(occurrences).toEqual([])
		})

		it("includes the following months when an earlier execution is overdue", () => {
			const occurrences = getDueOccurrences(
				{ ...recurrence, nextExecutionDate: dayjs("2026-01-15") },
				dayjs("2026-02-10")
			)

			expect(occurrences.map((occurrence) => occurrence.format("YYYY-MM-DD"))).toEqual([
				"2026-01-31",
				"2026-02-28",
			])
		})
	})

	describe("getNextExecutionDate", () => {
		it("returns the first day of the following month", () => {
			const nextExecutionDate = getNextExecutionDate(dayjs("2026-03-15T10:30:00"))

			expect(nextExecutionDate.format("YYYY-MM-DD HH:mm:ss.SSS")).toBe("2026-04-01 00:00:00.000")
		})

		it("rolls over to the next year in december", () => {
			const nextExecutionDate = getNextExecutionDate(dayjs("2026-12-20"))

			expect(nextExecutionDate.format("YYYY-MM-DD")).toBe("2027-01-01")
		})
	})
})
