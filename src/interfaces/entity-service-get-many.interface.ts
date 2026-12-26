import { SelectOptionsWithoutTable } from "../database/types/select-options-without-table.type"

export interface EntityServiceGetMany<TEntity> {
	getMany(options: SelectOptionsWithoutTable<TEntity>): Promise<TEntity[]>
}
