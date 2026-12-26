import { Where } from "../types/where.type"

export interface UpdateOptions<TEntity> {
	table: string
	data: Partial<TEntity>
	where?: Where<TEntity>
}
