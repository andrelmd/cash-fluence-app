import { SelectOptionsWithoutTable } from "../types/select-options-without-table.type"

export interface RepositoryGetMany<TEntity> {
	getMany(options?: SelectOptionsWithoutTable<TEntity>): Promise<TEntity[]>
}
