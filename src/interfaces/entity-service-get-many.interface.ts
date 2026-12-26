import { TSelectOptionsWithoutTable } from "../database/types/select-options-without-table.type"

export interface IEntityServiceGetMany<TEntity> {
	getMany(options: TSelectOptionsWithoutTable<TEntity>): Promise<TEntity[]>
}
