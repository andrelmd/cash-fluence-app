import { camelCaseToSnakeCase } from "../../utils/camel-case-to-snake-case.util"
import { SqlOperators } from "../constants/sql-operators.constants"
import { DeleteOptions } from "../interfaces/delete-options.interface"
import { SaveOptions } from "../interfaces/save-options.interface"
import { SelectOptions } from "../interfaces/select-options.interface"
import { SumOptions } from "../interfaces/sum-options.interface"
import { UpdateOptions } from "../interfaces/update-options.interface"
import { UpsertOptions } from "../interfaces/upsert-options.interface"
import { EntityValue } from "../types/entity-value.type"
import { OrderBy } from "../types/order-by.type"
import { QueryWhere } from "../types/query-where.type"
import { Where } from "../types/where.type"
import { WhereOperator } from "../types/where-operator.type"

export class QueryBuilder {
	buildSelectQuery<TEntity>(options: SelectOptions<TEntity>): { query: string; values: any[] } {
		const { table, where = null, limit, offset, groupBy, orderBy } = options

		const { clause: whereClause, values } = this.buildClauseWhere<TEntity>(where)

		const query = [
			this.buildClauseSelect(table),
			whereClause,
			this.buildClauseGroupBy(groupBy),
			this.buildClauseOrderBy(orderBy),
			this.buildClauseLimit(limit),
			this.buildClauseOffset(offset),
		]
			.filter(Boolean)
			.join(" ")

		return { query: `${query};`, values: values.flat() }
	}

	buildSumQuery<TEntity>(options: SumOptions<TEntity>): { query: string; values: any[] } {
		const { table, column, where } = options
		const columnName = camelCaseToSnakeCase(column)
		const { clause: whereClause, values } = this.buildClauseWhere(where ?? null)

		const query = [`SELECT COALESCE(SUM(${columnName}), 0) AS total FROM ${table}`, whereClause]
			.filter(Boolean)
			.join(" ")

		return { query: `${query};`, values: values.flat() }
	}

	buildInsertQuery<TEntity>(options: SaveOptions<TEntity>): { query: string; values: any[] } {
		const { data, table } = options

		if (!data) {
			throw new Error("Cannot build insert query with no data.")
		}

		const { clause: insertClause, values } = this.buildClauseInsert(data)

		const query = `INSERT INTO ${table} ${insertClause} RETURNING *;`

		return { query, values }
	}

	buildUpdateQuery<TEntity>(options: UpdateOptions<TEntity>): { query: string; values: any[] } {
		const { table, data, where = {} } = options
		const dataKeys = this.getDefinedKeys(data)

		if (dataKeys.length === 0) {
			throw new Error("Cannot build update query with no data to update.")
		}

		const { clause: setClause, values: setValues } = this.buildClauseSet(data)
		const { clause: whereClause, values: whereValues } = this.buildClauseWhere(where, dataKeys.length + 1)

		const query = [`UPDATE ${table}`, setClause, whereClause, "RETURNING *;"].filter(Boolean).join(" ")

		return { query, values: [...setValues, ...whereValues.flat()] }
	}

	buildDeleteQuery<TEntity>(options: DeleteOptions<TEntity>): { query: string; values: any[] } {
		const { table, where = {} } = options
		const { clause, values } = this.buildClauseWhere(where)

		const query = [`DELETE FROM ${table}`, clause].filter(Boolean).join(" ")

		return { query: `${query};`, values: values.flat() }
	}

	buildUpsertQuery<TEntity>(options: UpsertOptions<TEntity>): { query: string; values: any[] } {
		const { table, data, where, conflictTarget } = options

		let conflictColumns: Array<keyof TEntity> = []
		let whereCondition: Where<TEntity> | undefined

		if (conflictTarget && conflictTarget.length > 0) {
			conflictColumns = conflictTarget
			whereCondition = where
		} else {
			if (!where || Object.keys(where).length === 0) {
				throw new Error(
					"UPSERT operation requires a 'where' clause or 'conflictTarget' to identify conflict columns."
				)
			}
			conflictColumns = Object.keys(where) as Array<keyof TEntity>
		}

		const insertData = conflictTarget && conflictTarget.length > 0 ? data : { ...where, ...data }

		const insertKeys = this.getDefinedKeys(insertData)
		const insertValues = insertKeys.map((key) => insertData[key as keyof typeof insertData])
		const insertPlaceholders = insertKeys.map((_, i) => `$${i + 1}`).join(", ")

		const updateKeys = this.getDefinedKeys(data)

		let onConflictClause = "DO NOTHING"
		let whereValues: any[] = []

		if (updateKeys.length > 0) {
			const setClauses = updateKeys.map((key) => `${key} = excluded.${key}`).join(", ")
			onConflictClause = `DO UPDATE SET ${setClauses}`

			if (whereCondition) {
				const startIndex = insertValues.length + 1
				const { clause, values } = this.buildClauseWhere(whereCondition, startIndex)
				if (clause) {
					onConflictClause += ` ${clause}`
					whereValues = values
				}
			}
		}

		const query = `INSERT INTO ${table} (${insertKeys.join(", ")}) VALUES (${insertPlaceholders}) ON CONFLICT (${conflictColumns.join(", ")}) ${onConflictClause} RETURNING *;`

		return { query, values: [...insertValues, ...whereValues] }
	}

	private buildClauseSelect(table: string): string {
		return `SELECT * FROM ${table}`
	}

	private getDefinedKeys<TEntity>(data: Partial<TEntity>): string[] {
		return Object.keys(data).filter((key) => data?.[key as keyof TEntity] !== undefined)
	}
	private buildClauseInsert<TEntity>(data: Partial<TEntity>): { clause: string; values: any[] } {
		const keys = this.getDefinedKeys(data)
		const placeholders = keys.map((_, i) => `$${i + 1}`).join(",")
		const values = keys.map((key) => data[key as keyof TEntity])

		return {
			clause: `(${keys.join(",")}) VALUES (${placeholders})`,
			values,
		}
	}

	private buildClauseSet<TEntity>(data: Partial<TEntity>, startIndex: number = 1): { clause: string; values: any[] } {
		const keys = this.getDefinedKeys(data)
		const values = keys.map((key) => data[key as keyof TEntity])

		if (keys.length === 0) {
			return { clause: "", values: [] }
		}

		const setClause = keys.map((key, i) => `${key} = $${startIndex + i}`).join(", ")

		return { clause: `SET ${setClause}`, values }
	}

	private buildClauseLimit(limit?: number): string {
		return limit ? `LIMIT ${limit}` : ""
	}

	private buildClauseOffset(offset?: number): string {
		return offset ? `OFFSET ${offset}` : ""
	}

	private buildClauseGroupBy(groupBy?: string): string {
		return groupBy ? `GROUP BY ${groupBy}` : ""
	}

	private buildClauseOrderBy<TEntity>(orderBy?: OrderBy<TEntity>) {
		if (!orderBy) {
			return ""
		}

		const keys = Object.keys(orderBy)

		if (keys.length === 0) {
			return ""
		}

		return `ORDER BY ${keys.map((key) => `${key} ${orderBy[key as keyof OrderBy<TEntity>]?.toUpperCase()}`).join(", ")}`
	}

	private isIWhereOperator<TEntity>(
		value: EntityValue<TEntity> | EntityValue<TEntity>[]
	): value is WhereOperator<TEntity> {
		return typeof value === "object" && value !== null && "operator" in value && "value" in value
	}

	private operatorFactory<TEntity>(operator: WhereOperator<TEntity>["operator"]) {
		const operatorHandlers: Partial<
			Record<
				WhereOperator<TEntity>["operator"],
				(
					key: string,
					paramIndex: { value: number },
					value: EntityValue<TEntity> | EntityValue<TEntity>[]
				) => string
			>
		> = {
			BETWEEN: (key: string, paramIndex: { value: number }, value) => {
				if (!Array.isArray(value) || value.length !== 2) {
					throw new Error("BETWEEN operator requires an array with two values.")
				}
				const start = `$${paramIndex.value++}`
				const end = `$${paramIndex.value++}`
				return `${key} BETWEEN ${start} AND ${end}`
			},
		}

		const handler = operatorHandlers[operator]
		if (handler) return handler

		if (operator === SqlOperators.IS_NULL) {
			return (key: string) => `${key} IS NULL`
		}

		return (key: string, paramIndex: { value: number }) => `${key} ${operator} $${paramIndex.value++}`
	}

	private usesOperatorValue<TEntity>(value: EntityValue<TEntity>): boolean {
		return this.isIWhereOperator(value) && value.operator !== SqlOperators.IS_NULL
	}

	private buildWhereCondition<TEntity>(
		key: keyof Where<TEntity>,
		value: EntityValue<TEntity>,
		paramIndex: { value: number }
	): string {
		if (Array.isArray(value)) {
			const placeholders = value.map(() => `$${paramIndex.value++}`)
			return `${String(key)} IN (${placeholders.join(",")})`
		}

		if (this.isIWhereOperator(value)) {
			const operatorHandler = this.operatorFactory<TEntity>(value.operator)
			return operatorHandler(String(key), paramIndex, value.value)
		}

		return `${String(key)} = $${paramIndex.value++}`
	}

	private buildClauseWhere<TEntity>(where: Where<TEntity> | null, startIndex: number = 1): QueryWhere<TEntity> {
		if (!where || Object.keys(where).length === 0) {
			return { clause: "", values: [] }
		}

		const paramIndex = { value: startIndex }
		const allConditions: string[] = []
		const allValues: EntityValue<TEntity>[] = []

		const andEntries = Object.entries(where).filter(([key, value]) => key !== "$or" && value !== undefined) as [
			keyof Where<TEntity>,
			EntityValue<TEntity>,
		][]

		if (andEntries.length > 0) {
			const andConditions = andEntries.map(([key, value]) => this.buildWhereCondition(key, value, paramIndex))
			allConditions.push(...andConditions)

			andEntries.forEach(([, value]) => {
				if (this.isIWhereOperator(value)) {
					if (!this.usesOperatorValue(value)) return
					if (Array.isArray(value.value)) {
						allValues.push(...value.value)
					} else {
						allValues.push(value.value)
					}
				} else if (Array.isArray(value)) {
					allValues.push(...value)
				} else {
					allValues.push(value)
				}
			})
		}

		const orConditions = where.$or
		if (orConditions && orConditions.length > 0) {
			const orParts: string[] = []

			orConditions.forEach((orCondition) => {
				const orEntries = Object.entries(orCondition).filter(([, value]) => value !== undefined) as [
					keyof Where<TEntity>,
					EntityValue<TEntity>,
				][]

				if (orEntries.length > 0) {
					const conditions = orEntries.map(([key, value]) => this.buildWhereCondition(key, value, paramIndex))
					orParts.push(`(${conditions.join(" AND ")})`)

					orEntries.forEach(([, value]) => {
						if (this.isIWhereOperator(value)) {
							if (!this.usesOperatorValue(value)) return
							if (Array.isArray(value.value)) {
								allValues.push(...value.value)
							} else {
								allValues.push(value.value)
							}
						} else if (Array.isArray(value)) {
							allValues.push(...value)
						} else {
							allValues.push(value)
						}
					})
				}
			})

			if (orParts.length > 0) {
				allConditions.push(`(${orParts.join(" OR ")})`)
			}
		}

		if (allConditions.length === 0) {
			return { clause: "", values: [] }
		}

		return {
			clause: `WHERE ${allConditions.join(" AND ")}`,
			values: allValues,
		}
	}
}
