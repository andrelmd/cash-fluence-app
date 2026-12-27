import { describe, expect, it } from "vitest"
import { IsNull, LessThan, LessThanOrEqual } from "../operators/query-operators.helper"
import { DataMapper } from "./data-mapper.helper"
import { WhereClauseBuilder } from "./where-clause-builder.helper"

interface ExampleEntity {
	id: number
	amount: number
	paymentDate: string | null
	dueDate: string
	description: string
}

interface OperatorEntity {
	amount: number
}

describe("WhereClauseBuilder", () => {
	const builder = new WhereClauseBuilder(new DataMapper())

	it("returns an empty clause when there are no defined conditions", () => {
		expect(builder.build<ExampleEntity>(undefined)).toEqual({ clause: "", values: [] })
		expect(builder.build<ExampleEntity>({})).toEqual({ clause: "", values: [] })
		expect(builder.build<ExampleEntity>({ description: undefined })).toEqual({ clause: "", values: [] })
	})

	it("maps camelCase fields to snake_case columns and numbers parameters from startIndex", () => {
		const result = builder.build<ExampleEntity>(
			{
				paymentDate: LessThan("2026-01-01"),
				description: "Aluguel",
				id: 10,
			},
			3
		)

		expect(result).toEqual({
			clause: "WHERE payment_date < $3 AND description = $4 AND id = $5",
			values: ["2026-01-01", "Aluguel", 10],
		})
	})

	it("treats null equality as IS NULL without consuming a parameter", () => {
		const result = builder.build<ExampleEntity>({
			paymentDate: null,
			dueDate: LessThanOrEqual("2026-01-31"),
		})

		expect(result).toEqual({
			clause: "WHERE payment_date IS NULL AND due_date <= $1",
			values: ["2026-01-31"],
		})
	})

	it("compiles AND conditions, IN arrays and $or groups with correct parameter order", () => {
		const result = builder.build<ExampleEntity>({
			amount: [10, 20],
			id: 1,
			$or: [{ description: "A" }, { paymentDate: IsNull(), dueDate: LessThan("2026-02-01") }],
		})

		expect(result).toEqual({
			clause: "WHERE amount IN ($1, $2) AND id = $3 AND ((description = $4) OR (payment_date IS NULL AND due_date < $5))",
			values: [10, 20, 1, "A", "2026-02-01"],
		})
	})

	it("rejects empty IN arrays and null values inside arrays", () => {
		expect(() => builder.build<ExampleEntity>({ id: [] })).toThrow("IN condition")
		expect(() => builder.build<ExampleEntity>({ id: [1, null as unknown as number] })).toThrow("IN condition")
	})

	it("rejects operators with invalid values", () => {
		expect(() => builder.build<OperatorEntity>({ amount: { operator: "BETWEEN", value: [1] } as never })).toThrow(
			"BETWEEN operator requires"
		)
		expect(() => builder.build<OperatorEntity>({ amount: { operator: "LIKE", value: null } as never })).toThrow(
			"non-null value"
		)
	})

	it("rejects unsupported operators at runtime", () => {
		expect(() => builder.build<OperatorEntity>({ amount: { operator: "DROP", value: 1 } as never })).toThrow(
			"Unsupported SQL operator"
		)
	})
})
