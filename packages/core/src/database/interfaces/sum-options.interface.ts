import { Tables } from "../constants/tables.constants"
import { Where } from "../types/where.type"

export interface SumOptions<TEntity> {
	table: Tables
	column: keyof TEntity & string
	where?: Where<TEntity>
}
