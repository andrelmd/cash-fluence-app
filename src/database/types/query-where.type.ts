import { EntityValue } from "./entity-value.type"

export type QueryWhere<TEntity> = { clause: string; values: EntityValue<TEntity>[] }
