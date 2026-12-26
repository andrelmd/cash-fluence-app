import { SqlOperators } from "../constants/sql-operators.constants"
import { EntityValue } from "./entity-value.type"

export type WhereOperator<TEntity> = { operator: SqlOperators; value: EntityValue<TEntity> | EntityValue<TEntity>[] }
