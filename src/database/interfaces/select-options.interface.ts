import { TOrderBy } from "../types/order-by.type"
import { TWhere } from "../types/where.type"

export interface ISelectOptions<TEntity> {
	table: string
	where?: TWhere<TEntity>
	limit?: number
	offset?: number
	orderBy?: TOrderBy<TEntity>
	groupBy?: string
}
