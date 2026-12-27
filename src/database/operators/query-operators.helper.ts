import { SqlOperators } from "../constants/sql-operators.constants"
import { EntityValue } from "../types/entity-value.type"
import { WhereOperator } from "../types/where-operator.type"

/**
 * Creates a "greater than" condition for a query.
 * @example where: { amount: GreaterThan(100) }
 */
export function GreaterThan<TEntity>(value: EntityValue<TEntity>): WhereOperator<TEntity> {
	return { operator: SqlOperators.GREATER_THAN, value }
}

/**
 * Creates a "less than" condition for a query.
 * @example where: { amount: LessThan(100) }
 */
export function LessThan<TEntity>(value: EntityValue<TEntity>): WhereOperator<TEntity> {
	return { operator: SqlOperators.LESS_THAN, value }
}

/**
 * Creates a "less than or equal" condition for a query
 * @example where: { amount: LessThanOrEqual(100) }
 */
export function LessThanOrEqual<TEntity>(value: EntityValue<TEntity>): WhereOperator<TEntity> {
	return { operator: SqlOperators.LESS_THAN_OR_EQUAL, value }
}

/**
 * Creates a "greater than or equal" condition for a query.
 * @example where: { amount: GreaterThanOrEqual(100) }
 */
export function GreaterThanOrEqual<TEntity>(value: EntityValue<TEntity>): WhereOperator<TEntity> {
	return { operator: SqlOperators.GREATER_THAN_OR_EQUAL, value }
}

/**
 * Creates a "Between" condition for a query
 * @example where: {date: Between(yesterday, today)}
 */

export function Between<TEntity>(start: EntityValue<TEntity>, end: EntityValue<TEntity>): WhereOperator<TEntity> {
	return { operator: SqlOperators.BETWEEN, value: [start, end] }
}

/**
 * Creates an "is null" condition for a query.
 * @example where: { paymentDate: IsNull() }
 */
export function IsNull<TEntity>(): WhereOperator<TEntity> {
	return { operator: SqlOperators.IS_NULL, value: undefined }
}
