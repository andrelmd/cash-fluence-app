import { Where } from "../types/where.type"

export interface DeleteOptions<TEntity> {
	table: string
	where?: Where<TEntity>
}
