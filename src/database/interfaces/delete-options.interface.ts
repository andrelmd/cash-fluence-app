import { Tables } from "../constants/tables.constants"
import { Where } from "../types/where.type"

export interface DeleteOptions<TEntity> {
	table: Tables
	where?: Where<TEntity>
}
