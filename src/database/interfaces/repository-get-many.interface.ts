import { TSelectOptionsWithoutTable } from "../types/select-options-without-table.type"

export interface IRepositoryGetMany<TEntity> {
	getMany(options?: TSelectOptionsWithoutTable<TEntity>): Promise<TEntity[]>
}
