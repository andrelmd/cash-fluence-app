import { SelectOptionsWithoutTable } from "../types/select-options-without-table.type"

export interface RepositoryGetOne<TEntity> {
	getOne(options: SelectOptionsWithoutTable<TEntity>): Promise<TEntity | null>
}
