import { OrderBy } from "../types/order-by.type"
import { Where } from "../types/where.type"

export interface SelectOptions<TEntity> {
	table: string
	where?: Where<TEntity>
	limit?: number
	offset?: number
	orderBy?: OrderBy<TEntity>
	groupBy?: string
}
