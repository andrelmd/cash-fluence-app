import { Tables } from "../constants/tables.constants"
import { Where } from "../types/where.type"

export interface UpsertOptions<TEntity> {
	table: Tables
	data: Partial<TEntity>
	where?: Where<TEntity>
	conflictTarget: Array<keyof TEntity & string>
}
