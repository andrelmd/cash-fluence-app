import { SqlOperators } from "../constants/sql-operators.constants"
import { TEntityValue } from "./entity-value.type"

export type TWhereOperator<TEntity> = { operator: SqlOperators; value: TEntityValue<TEntity> | TEntityValue<TEntity>[] }
