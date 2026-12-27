import { Tables } from "../constants/tables.constants"

export interface SaveOptions<TEntity> {
	table: Tables
	data: Partial<TEntity>
}
