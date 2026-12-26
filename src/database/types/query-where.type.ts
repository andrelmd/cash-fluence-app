import { TEntityValue } from "./entity-value.type"

export type TQueryWhere<TEntity> = { clause: string; values: TEntityValue<TEntity>[] }
