import { DeleteOptions } from "../interfaces/delete-options.interface"
import { SaveOptions } from "../interfaces/save-options.interface"
import { SelectOptions } from "../interfaces/select-options.interface"
import { SumOptions } from "../interfaces/sum-options.interface"
import { UpdateOptions } from "../interfaces/update-options.interface"
import { UpsertOptions } from "../interfaces/upsert-options.interface"
import { BuiltQuery } from "../types/built-query.type"
import { OrderBy } from "../types/order-by.type"
import { QueryParameter } from "../types/query-parameter.type"
import { DataMapper } from "./data-mapper.helper"
import { assertSqlIdentifier } from "./sql-identifier.helper"
import { WhereClauseBuilder } from "./where-clause-builder.helper"

export class QueryBuilder {
	private readonly whereClauseBuilder: WhereClauseBuilder

	constructor(private readonly dataMapper: DataMapper = new DataMapper()) {
		this.whereClauseBuilder = new WhereClauseBuilder(this.dataMapper)
	}

	buildSelectQuery<TEntity>(options: SelectOptions<TEntity>): BuiltQuery {
		const { table, where, limit, offset, groupBy, orderBy } = options
		const whereResult = this.whereClauseBuilder.build(where)
		const values = [...whereResult.values]
		const pagination = this.buildPaginationClauses(limit, offset, values)

		const query = [
			`SELECT * FROM ${this.resolveTable(table)}`,
			whereResult.clause,
			this.buildClauseGroupBy(groupBy),
			this.buildClauseOrderBy(orderBy),
			pagination.limitClause,
			pagination.offsetClause,
		]
			.filter(Boolean)
			.join(" ")

		return { query: `${query};`, values }
	}

	buildSumQuery<TEntity>(options: SumOptions<TEntity>): BuiltQuery {
		const { table, column, where } = options
		const columnName = assertSqlIdentifier(this.dataMapper.toColumnName(column), "column")
		const whereResult = this.whereClauseBuilder.build(where)

		const query = [
			`SELECT COALESCE(SUM(${columnName}), 0) AS total FROM ${this.resolveTable(table)}`,
			whereResult.clause,
		]
			.filter(Boolean)
			.join(" ")

		return { query: `${query};`, values: whereResult.values }
	}

	buildInsertQuery<TEntity>(options: SaveOptions<TEntity>): BuiltQuery {
		const { table, data } = options
		const entries = this.getDefinedEntries(data)

		if (entries.length === 0) {
			throw new Error("Cannot build insert query with no data.")
		}

		const columns = entries.map(([key]) => this.toColumnName(key))
		const values = entries.map(([, value]) => this.dataMapper.serializeValue(value))
		const placeholders = values.map((_, index) => `$${index + 1}`)
		const insertClause = `(${columns.join(", ")}) VALUES (${placeholders.join(", ")})`

		return {
			query: `INSERT INTO ${this.resolveTable(table)} ${insertClause} RETURNING *;`,
			values,
		}
	}

	buildUpdateQuery<TEntity>(options: UpdateOptions<TEntity>): BuiltQuery {
		const { table, data, where = {} } = options
		const entries = this.getDefinedEntries(data)

		if (entries.length === 0) {
			throw new Error("Cannot build update query with no data to update.")
		}

		const columns = entries.map(([key]) => this.toColumnName(key))
		const setValues = entries.map(([, value]) => this.dataMapper.serializeValue(value))
		const setClause = `SET ${columns.map((column, index) => `${column} = $${index + 1}`).join(", ")}`
		const whereResult = this.whereClauseBuilder.build(where, setValues.length + 1)

		if (!whereResult.clause) {
			throw new Error("Cannot build update query without a where clause.")
		}

		const query = [`UPDATE ${this.resolveTable(table)}`, setClause, whereResult.clause, "RETURNING *;"].join(" ")

		return { query, values: [...setValues, ...whereResult.values] }
	}

	buildDeleteQuery<TEntity>(options: DeleteOptions<TEntity>): BuiltQuery {
		const { table, where = {} } = options
		const whereResult = this.whereClauseBuilder.build(where)

		if (!whereResult.clause) {
			throw new Error("Cannot build delete query without a where clause.")
		}

		return {
			query: `DELETE FROM ${this.resolveTable(table)} ${whereResult.clause};`,
			values: whereResult.values,
		}
	}

	buildUpsertQuery<TEntity>(options: UpsertOptions<TEntity>): BuiltQuery {
		const { table, data, where, conflictTarget } = options

		if (!conflictTarget || conflictTarget.length === 0) {
			throw new Error("Cannot build upsert query without a conflictTarget.")
		}

		const entries = this.getDefinedEntries(data)
		if (entries.length === 0) {
			throw new Error("Cannot build upsert query with no data.")
		}

		const conflictColumns = conflictTarget.map((key) => this.toColumnName(String(key)))
		const insertColumns = entries.map(([key]) => this.toColumnName(key))
		const insertValues = entries.map(([, value]) => this.dataMapper.serializeValue(value))
		const insertPlaceholders = insertValues.map((_, index) => `$${index + 1}`)

		const updateClauses = entries.map(([key]) => {
			const column = this.toColumnName(key)
			return `${column} = excluded.${column}`
		})

		let onConflictClause = `DO UPDATE SET ${updateClauses.join(", ")}`
		let whereValues: QueryParameter[] = []

		if (where) {
			const whereResult = this.whereClauseBuilder.build(where, insertValues.length + 1)
			if (whereResult.clause) {
				onConflictClause += ` ${whereResult.clause}`
				whereValues = whereResult.values
			}
		}

		const query = [
			`INSERT INTO ${this.resolveTable(table)} (${insertColumns.join(", ")})`,
			`VALUES (${insertPlaceholders.join(", ")})`,
			`ON CONFLICT (${conflictColumns.join(", ")})`,
			`${onConflictClause} RETURNING *;`,
		].join(" ")

		return { query, values: [...insertValues, ...whereValues] }
	}

	private resolveTable(table: string): string {
		return assertSqlIdentifier(table, "table")
	}

	private toColumnName(key: string): string {
		return assertSqlIdentifier(this.dataMapper.toColumnName(key), "column")
	}

	private getDefinedEntries<TEntity>(data: Partial<TEntity>): [string, unknown][] {
		return Object.entries(data ?? {}).filter(([, value]) => value !== undefined)
	}

	private buildClauseGroupBy(groupBy?: string): string {
		if (!groupBy) return ""
		return `GROUP BY ${this.toColumnName(groupBy)}`
	}

	private buildClauseOrderBy<TEntity>(orderBy?: OrderBy<TEntity>): string {
		if (!orderBy) return ""

		const entries = Object.entries(orderBy).filter(([, direction]) => direction !== undefined)
		if (entries.length === 0) return ""

		const clauses = entries.map(([key, direction]) => {
			const column = this.toColumnName(key)
			return `${column} ${this.normalizeSortDirection(direction, column)}`
		})

		return `ORDER BY ${clauses.join(", ")}`
	}

	private normalizeSortDirection(direction: unknown, column: string): "ASC" | "DESC" {
		const normalized = typeof direction === "string" ? direction.toUpperCase() : ""
		if (normalized !== "ASC" && normalized !== "DESC") {
			throw new Error(`Invalid sort direction for '${column}': ${String(direction)}`)
		}

		return normalized
	}

	private buildPaginationClauses(
		limit: number | undefined,
		offset: number | undefined,
		values: QueryParameter[]
	): { limitClause: string; offsetClause: string } {
		let limitClause = ""
		let offsetClause = ""

		if (limit !== undefined) {
			this.assertNonNegativeInteger(limit, "limit")
			values.push(limit)
			limitClause = `LIMIT $${values.length}`
		}

		if (offset !== undefined) {
			this.assertNonNegativeInteger(offset, "offset")
			if (limit === undefined) {
				limitClause = "LIMIT -1"
			}
			values.push(offset)
			offsetClause = `OFFSET $${values.length}`
		}

		return { limitClause, offsetClause }
	}

	private assertNonNegativeInteger(value: number, label: string): void {
		if (!Number.isInteger(value) || value < 0) {
			throw new Error(`Invalid SQL ${label}: expected a non-negative integer.`)
		}
	}
}
