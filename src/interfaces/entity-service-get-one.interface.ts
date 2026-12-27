import { SelectOptionsWithoutTable } from "../database/types/select-options-without-table.type"

export interface EntityServiceGetOne<TEntity> {
	getOne(options: SelectOptionsWithoutTable<TEntity>): Promise<TEntity | null>
}
