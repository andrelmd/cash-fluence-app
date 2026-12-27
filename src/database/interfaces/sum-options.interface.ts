import { Where } from "../types/where.type"

export interface SumOptions<TEntity> {
	table: string
	column: keyof TEntity & string
	where?: Where<TEntity>
}
