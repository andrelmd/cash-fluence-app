import { EntityValue } from "./entity-value.type"
import { WhereOperator } from "./where-operator.type"

type OperatorValue<TEntity> = NonNullable<EntityValue<TEntity>>

export type WhereValue<TEntity> =
	| EntityValue<TEntity>
	| OperatorValue<TEntity>[]
	| WhereOperator<OperatorValue<TEntity>>

export type WhereCondition<TEntity> = {
	[key in keyof TEntity]?: WhereValue<TEntity>
}

export type Where<TEntity> = WhereCondition<TEntity> & {
	$or?: WhereCondition<TEntity>[]
}
