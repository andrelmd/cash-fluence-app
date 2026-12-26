import { EntityValue } from "./entity-value.type"

export type WhereCondition<TEntity> = {
	[key in keyof Partial<TEntity>]: EntityValue<TEntity>
}

export type Where<TEntity> = WhereCondition<TEntity> & {
	$or?: WhereCondition<TEntity>[]
}
