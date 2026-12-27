import { describe, expect, it } from "vitest"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { DataMapper } from "./data-mapper.helper"
import { QueryBuilder } from "./query-builder.helper"
import { IsNull, LessThan, LessThanOrEqual } from "../operators/query-operators.helper"
import { Where } from "../types/where.type"

interface ExampleEntity {
	amount: number
	paymentDate: string | null
	dueDate: string
	type: TransactionType
}

describe("QueryBuilder", () => {
	const builder = new QueryBuilder()
	const dataMapper = new DataMapper()
	const toRawWhere = (where: Where<ExampleEntity>) => dataMapper.transformToRaw(where) as Where<ExampleEntity>

	it("builds a sum query with snake_case column and filtered where clause", () => {
		const { query, values } = builder.buildSumQuery<ExampleEntity>({
			table: "transactions",
			column: "amount",
			where: toRawWhere({
				paymentDate: LessThan("2026-01-01"),
				type: TransactionType.INCOME,
			}),
		})

		expect(query).toBe(
			"SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE payment_date < $1 AND type = $2;"
		)
		expect(values).toEqual(["2026-01-01", TransactionType.INCOME])
	})

	it("builds an IS NULL condition without consuming a parameter", () => {
		const { query, values } = builder.buildSelectQuery<ExampleEntity>({
			table: "transactions",
			where: toRawWhere({
				paymentDate: IsNull(),
				dueDate: LessThanOrEqual("2026-01-31"),
			}),
		})

		expect(query).toBe("SELECT * FROM transactions WHERE payment_date IS NULL AND due_date <= $1;")
		expect(values).toEqual(["2026-01-31"])
	})

	it("supports IS NULL inside $or conditions", () => {
		const { query, values } = builder.buildSelectQuery<ExampleEntity>({
			table: "transactions",
			where: toRawWhere({
				$or: [{ paymentDate: IsNull() }, { type: TransactionType.EXPENSE }],
			}),
		})

		expect(query).toBe("SELECT * FROM transactions WHERE ((payment_date IS NULL) OR (type = $1));")
		expect(values).toEqual([TransactionType.EXPENSE])
	})
})
