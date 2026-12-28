import dayjs from "dayjs"
import { describe, expect, it } from "vitest"
import { DataMapper } from "./data-mapper.helper"

describe("DataMapper", () => {
	const mapper = new DataMapper()

	it("converts snake_case columns to camelCase fields and ISO strings to dayjs", () => {
		const entity = mapper.transformToEntity<{
			paymentDate: dayjs.Dayjs | null
			monthlyLimit: number
			description: string
		}>({
			payment_date: "2026-01-31T23:59:59.000Z",
			monthly_limit: 500,
			description: "Compra",
		})

		expect(dayjs.isDayjs(entity.paymentDate)).toBe(true)
		expect(entity.paymentDate?.toISOString()).toBe("2026-01-31T23:59:59.000Z")
		expect(entity.monthlyLimit).toBe(500)
		expect(entity.description).toBe("Compra")
	})

	it("does not convert non-ISO date strings into dayjs objects", () => {
		const entity = mapper.transformToEntity<{ dueDate: string }>({
			due_date: "2026-01-31T23:59:59.000Z extra",
		})

		expect(entity.dueDate).toBe("2026-01-31T23:59:59.000Z extra")
	})

	it("converts camelCase field names to snake_case column names", () => {
		expect(mapper.toColumnName("paymentDate")).toBe("payment_date")
		expect(mapper.toColumnName("id")).toBe("id")
	})

	it("serializes dayjs and Date values to ISO strings", () => {
		const dayjsValue = dayjs("2026-02-10T12:30:00.000Z")
		const dateValue = new Date("2026-02-11T12:30:00.000Z")

		expect(mapper.serializeValue(dayjsValue)).toBe("2026-02-10T12:30:00.000Z")
		expect(mapper.serializeValue(dateValue)).toBe("2026-02-11T12:30:00.000Z")
	})

	it("keeps primitive SQL values and rejects unsupported objects", () => {
		expect(mapper.serializeValue("text")).toBe("text")
		expect(mapper.serializeValue(10)).toBe(10)
		expect(mapper.serializeValue(false)).toBe(false)
		expect(mapper.serializeValue(null)).toBeNull()

		expect(() => mapper.serializeValue({ foo: "bar" })).toThrow("Unsupported SQL value")
		expect(() => mapper.serializeValue(undefined)).toThrow("Unsupported SQL value")
	})
})
