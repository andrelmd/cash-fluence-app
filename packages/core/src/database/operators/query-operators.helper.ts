import { SqlOperators } from "../constants/sql-operators.constants"
import { WhereOperator } from "../types/where-operator.type"

/**
 * Creates a "greater than" condition for a query.
 * @example where: { amount: GreaterThan(100) }
 */
export function GreaterThan<TValue>(value: TValue): WhereOperator<TValue> {
	return { operator: SqlOperators.GREATER_THAN, value }
}

/**
 * Creates a "less than" condition for a query.
 * @example where: { amount: LessThan(100) }
 */
export function LessThan<TValue>(value: TValue): WhereOperator<TValue> {
	return { operator: SqlOperators.LESS_THAN, value }
}

/**
 * Creates a "less than or equal" condition for a query
 * @example where: { amount: LessThanOrEqual(100) }
 */
export function LessThanOrEqual<TValue>(value: TValue): WhereOperator<TValue> {
	return { operator: SqlOperators.LESS_THAN_OR_EQUAL, value }
}

/**
 * Creates a "greater than or equal" condition for a query.
 * @example where: { amount: GreaterThanOrEqual(100) }
 */
export function GreaterThanOrEqual<TValue>(value: TValue): WhereOperator<TValue> {
	return { operator: SqlOperators.GREATER_THAN_OR_EQUAL, value }
}

/**
 * Creates a "Between" condition for a query
 * @example where: {date: Between(yesterday, today)}
 */
export function Between<TValue>(start: TValue, end: TValue): WhereOperator<TValue> {
	return { operator: SqlOperators.BETWEEN, value: [start, end] }
}

/**
 * Creates an "is null" condition for a query.
 * @example where: { paymentDate: IsNull() }
 */
export function IsNull(): WhereOperator<never> {
	return { operator: SqlOperators.IS_NULL }
}
