import { SqlOperators } from "../constants/sql-operators.constants"
import { WhereValue, WhereCondition, Where } from "../types/where.type"
import { WhereOperator } from "../types/where-operator.type"
import { QueryParameter } from "../types/query-parameter.type"
import { QueryWhere } from "../types/query-where.type"
import { DataMapper } from "./data-mapper.helper"
import { assertSqlIdentifier } from "./sql-identifier.helper"

const COMPARISON_OPERATORS = new Set<SqlOperators>([
	SqlOperators.LESS_THAN,
	SqlOperators.LESS_THAN_OR_EQUAL,
	SqlOperators.GREATER_THAN,
	SqlOperators.GREATER_THAN_OR_EQUAL,
	SqlOperators.LIKE,
])

interface ParameterState {
	nextIndex: number
}

interface CompiledCondition {
	clause: string
	values: QueryParameter[]
}

export class WhereClauseBuilder {
	constructor(private readonly dataMapper: DataMapper = new DataMapper()) {}

	build<TEntity>(where: Where<TEntity> | null | undefined, startIndex: number = 1): QueryWhere {
		if (!where) return { clause: "", values: [] }

		const state: ParameterState = { nextIndex: startIndex }
		const compiled = this.compileWhere(where, state)

		if (!compiled.clause) return { clause: "", values: [] }

		return {
			clause: `WHERE ${compiled.clause}`,
			values: compiled.values,
		}
	}

	private compileWhere<TEntity>(
		where: Where<TEntity> | WhereCondition<TEntity>,
		state: ParameterState
	): CompiledCondition {
		const clauses: string[] = []
		const values: QueryParameter[] = []

		for (const [key, rawValue] of Object.entries(where)) {
			if (key === "$or" || rawValue === undefined) continue

			const condition = this.compileCondition<TEntity>(key, rawValue as WhereValue<TEntity>, state)
			clauses.push(condition.clause)
			values.push(...condition.values)
		}

		const orConditions = (where as Where<TEntity>).$or
		if (orConditions && orConditions.length > 0) {
			const orParts: string[] = []

			for (const orCondition of orConditions) {
				const compiled = this.compileWhere(orCondition, state)
				if (!compiled.clause) continue

				orParts.push(`(${compiled.clause})`)
				values.push(...compiled.values)
			}

			if (orParts.length > 0) {
				clauses.push(`(${orParts.join(" OR ")})`)
			}
		}

		return { clause: clauses.join(" AND "), values }
	}

	private compileCondition<TEntity>(
		key: string,
		value: WhereValue<TEntity>,
		state: ParameterState
	): CompiledCondition {
		const column = assertSqlIdentifier(this.dataMapper.toColumnName(key), "column")

		if (value === null) {
			return { clause: `${column} IS NULL`, values: [] }
		}

		if (Array.isArray(value)) {
			return this.compileInCondition(column, value, state)
		}

		if (this.isWhereOperator(value)) {
			return this.compileOperator(column, value, state)
		}

		return this.compileEquality(column, value, state)
	}

	private compileEquality(column: string, value: unknown, state: ParameterState): CompiledCondition {
		const parameterIndex = state.nextIndex++
		return {
			clause: `${column} = $${parameterIndex}`,
			values: [this.dataMapper.serializeValue(value)],
		}
	}

	private compileInCondition(column: string, rawValues: unknown[], state: ParameterState): CompiledCondition {
		if (rawValues.length === 0) {
			throw new Error(`IN condition for '${column}' requires at least one value.`)
		}

		const values = rawValues.map((rawValue) => {
			if (rawValue === null || rawValue === undefined) {
				throw new Error(`IN condition for '${column}' does not accept null or undefined values.`)
			}

			return this.dataMapper.serializeValue(rawValue)
		})

		const placeholders = values.map(() => `$${state.nextIndex++}`)
		return {
			clause: `${column} IN (${placeholders.join(", ")})`,
			values,
		}
	}

	private compileOperator(
		column: string,
		operator: WhereOperator<unknown>,
		state: ParameterState
	): CompiledCondition {
		if (operator.operator === SqlOperators.IS_NULL) {
			return { clause: `${column} IS NULL`, values: [] }
		}

		if (operator.operator === SqlOperators.BETWEEN) {
			return this.compileBetween(column, operator.value, state)
		}

		if (!COMPARISON_OPERATORS.has(operator.operator)) {
			throw new Error(`Unsupported SQL operator: ${String(operator.operator)}`)
		}

		const operand = operator.value
		if (operand === null || operand === undefined || Array.isArray(operand)) {
			throw new Error(`Operator '${operator.operator}' requires a non-null value.`)
		}

		const parameterIndex = state.nextIndex++
		return {
			clause: `${column} ${operator.operator} $${parameterIndex}`,
			values: [this.dataMapper.serializeValue(operand)],
		}
	}

	private compileBetween(column: string, rawRange: unknown, state: ParameterState): CompiledCondition {
		if (!Array.isArray(rawRange) || rawRange.length !== 2) {
			throw new Error("BETWEEN operator requires an array with two values.")
		}

		const [start, end] = rawRange
		if (start === null || start === undefined || end === null || end === undefined) {
			throw new Error("BETWEEN operator requires two non-null values.")
		}

		const startIndex = state.nextIndex++
		const endIndex = state.nextIndex++
		return {
			clause: `${column} BETWEEN $${startIndex} AND $${endIndex}`,
			values: [this.dataMapper.serializeValue(start), this.dataMapper.serializeValue(end)],
		}
	}

	private isWhereOperator(value: unknown): value is WhereOperator<unknown> {
		return (
			typeof value === "object" &&
			value !== null &&
			"operator" in value &&
			typeof (value as { operator?: unknown }).operator === "string"
		)
	}
}
