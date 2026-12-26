import { WhereOperator } from "./where-operator.type"

export type EntityValue<TEntity> =
	| Partial<TEntity[keyof TEntity]>
	| Partial<TEntity[keyof TEntity]>[]
	| WhereOperator<TEntity>
	| undefined
