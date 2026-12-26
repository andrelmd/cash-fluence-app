import { Where } from "../types/where.type"

export interface UpsertOptions<TEntity> {
	table: string
	data: Partial<TEntity>
	where?: Where<TEntity>
	conflictTarget: Array<keyof TEntity>
}
