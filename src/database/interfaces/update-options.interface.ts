import { Tables } from "../constants/tables.constants"
import { Where } from "../types/where.type"

export interface UpdateOptions<TEntity> {
	table: Tables
	data: Partial<TEntity>
	where?: Where<TEntity>
}
