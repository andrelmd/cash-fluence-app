import dayjs from "dayjs"
import { describe, expect, it } from "vitest"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Tables } from "../constants/tables.constants"
import { Between, IsNull, LessThan, LessThanOrEqual } from "../operators/query-operators.helper"
import { QueryBuilder } from "./query-builder.helper"

interface ExampleEntity {
	id: number
	amount: number
	createDate: string
	paymentDate: string | null
	dueDate: string
	description: string
	type: TransactionType
}

interface LockEntity {
	key: string
	expiresAt: dayjs.Dayjs
}

describe("QueryBuilder", () => {
	const builder = new QueryBuilder()

	it("builds a sum query with snake_case column and filtered where clause", () => {
		const { query, values } = builder.buildSumQuery<ExampleEntity>({
			table: Tables.TRANSACTIONS,
			column: "amount",
			where: {
				paymentDate: LessThan("2026-01-01"),
				type: TransactionType.INCOME,
			},
		})

		expect(query).toBe(
			"SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE payment_date < $1 AND type = $2;"
		)
		expect(values).toEqual(["2026-01-01", TransactionType.INCOME])
	})

	it("builds a select query with IS NULL, ordering and pagination parameters", () => {
		const { query, values } = builder.buildSelectQuery<ExampleEntity>({
			table: Tables.TRANSACTIONS,
			where: {
				paymentDate: IsNull(),
				dueDate: LessThanOrEqual("2026-01-31"),
			},
			orderBy: { dueDate: "desc", amount: "asc" },
			limit: 10,
			offset: 20,
		})

		expect(query).toBe(
			"SELECT * FROM transactions WHERE payment_date IS NULL AND due_date <= $1 ORDER BY due_date DESC, amount ASC LIMIT $2 OFFSET $3;"
		)
		expect(values).toEqual(["2026-01-31", 10, 20])
	})

	it("supports IS NULL inside $or and BETWEEN with stable parameter order", () => {
		const { query, values } = builder.buildSelectQuery<ExampleEntity>({
			table: Tables.TRANSACTIONS,
			where: {
				$or: [{ paymentDate: IsNull() }, { type: TransactionType.EXPENSE }],
				amount: Between(100, 200),
			},
		})

		expect(query).toBe(
			"SELECT * FROM transactions WHERE amount BETWEEN $1 AND $2 AND ((payment_date IS NULL) OR (type = $3));"
		)
		expect(values).toEqual([100, 200, TransactionType.EXPENSE])
	})

	it("supports LIMIT 0 and OFFSET without LIMIT", () => {
		const withZeroLimit = builder.buildSelectQuery<ExampleEntity>({
			table: Tables.TRANSACTIONS,
			limit: 0,
		})
		expect(withZeroLimit).toEqual({ query: "SELECT * FROM transactions LIMIT $1;", values: [0] })

		const withOffsetOnly = builder.buildSelectQuery<ExampleEntity>({
			table: Tables.TRANSACTIONS,
			offset: 5,
		})
		expect(withOffsetOnly).toEqual({
			query: "SELECT * FROM transactions LIMIT -1 OFFSET $1;",
			values: [5],
		})
	})

	it("rejects invalid pagination, directions and identifiers", () => {
		expect(() => builder.buildSelectQuery<ExampleEntity>({ table: Tables.TRANSACTIONS, limit: -1 })).toThrow(
			"limit"
		)
		expect(() => builder.buildSelectQuery<ExampleEntity>({ table: Tables.TRANSACTIONS, offset: 1.5 })).toThrow(
			"offset"
		)
		expect(() =>
			builder.buildSelectQuery<ExampleEntity>({
				table: Tables.TRANSACTIONS,
				orderBy: { dueDate: "sideways" as never },
			})
		).toThrow("sort direction")
		expect(() =>
			builder.buildSelectQuery<ExampleEntity>({ table: "transactions; DROP TABLE x" as Tables })
		).toThrow("Invalid SQL table")
	})

	it("builds a parameterized insert query and normalizes dates", () => {
		const expiresAt = dayjs("2026-03-01T23:59:59.000Z")
		const { query, values } = builder.buildInsertQuery<LockEntity>({
			table: Tables.LOCKS,
			data: { key: "recurrence_processor", expiresAt },
		})

		expect(query).toBe("INSERT INTO locks (key, expires_at) VALUES ($1, $2) RETURNING *;")
		expect(values).toEqual(["recurrence_processor", "2026-03-01T23:59:59.000Z"])
	})

	it("rejects insert queries without defined data", () => {
		expect(() => builder.buildInsertQuery<LockEntity>({ table: Tables.LOCKS, data: {} })).toThrow(
			"Cannot build insert query"
		)
		expect(() => builder.buildInsertQuery<LockEntity>({ table: Tables.LOCKS, data: { key: undefined } })).toThrow(
			"Cannot build insert query"
		)
	})

	it("builds an update query with set values before where parameters", () => {
		const { query, values } = builder.buildUpdateQuery<ExampleEntity>({
			table: Tables.TRANSACTIONS,
			data: { description: null as unknown as string, amount: 200 },
			where: { id: 7, dueDate: LessThan("2026-04-01") },
		})

		expect(query).toBe(
			"UPDATE transactions SET description = $1, amount = $2 WHERE id = $3 AND due_date < $4 RETURNING *;"
		)
		expect(values).toEqual([null, 200, 7, "2026-04-01"])
	})

	it("rejects update and delete queries without data or where clause", () => {
		expect(() =>
			builder.buildUpdateQuery<ExampleEntity>({
				table: Tables.TRANSACTIONS,
				data: {},
				where: { id: 1 },
			})
		).toThrow("Cannot build update query with no data")
		expect(() =>
			builder.buildUpdateQuery<ExampleEntity>({
				table: Tables.TRANSACTIONS,
				data: { amount: 10 },
				where: { id: undefined },
			})
		).toThrow("Cannot build update query without a where clause")
		expect(() => builder.buildDeleteQuery<ExampleEntity>({ table: Tables.TRANSACTIONS })).toThrow(
			"Cannot build delete query without a where clause"
		)
		expect(() =>
			builder.buildDeleteQuery<ExampleEntity>({ table: Tables.TRANSACTIONS, where: { id: undefined } })
		).toThrow("Cannot build delete query without a where clause")
	})

	it("builds a delete query when a where clause exists", () => {
		const { query, values } = builder.buildDeleteQuery<ExampleEntity>({
			table: Tables.TRANSACTIONS,
			where: { id: 4 },
		})

		expect(query).toBe("DELETE FROM transactions WHERE id = $1;")
		expect(values).toEqual([4])
	})

	it("builds an upsert query with conflict target, update fields and where parameters", () => {
		const expiresAt = dayjs("2026-03-01T23:59:59.000Z")
		const { query, values } = builder.buildUpsertQuery<LockEntity>({
			table: Tables.LOCKS,
			conflictTarget: ["key"],
			data: { key: "recurrence_processor", expiresAt },
			where: { expiresAt: LessThan(expiresAt) },
		})

		expect(query).toBe(
			"INSERT INTO locks (key, expires_at) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET key = excluded.key, expires_at = excluded.expires_at WHERE expires_at < $3 RETURNING *;"
		)
		expect(values).toEqual(["recurrence_processor", "2026-03-01T23:59:59.000Z", "2026-03-01T23:59:59.000Z"])
	})

	it("rejects upsert without conflict target or data", () => {
		expect(() =>
			builder.buildUpsertQuery<LockEntity>({
				table: Tables.LOCKS,
				conflictTarget: [],
				data: { key: "x" },
			})
		).toThrow("conflictTarget")
		expect(() =>
			builder.buildUpsertQuery<LockEntity>({
				table: Tables.LOCKS,
				conflictTarget: ["key"],
				data: {},
			})
		).toThrow("Cannot build upsert query")
	})
})
