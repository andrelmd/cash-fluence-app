import { QueryResult } from "@tauri-apps/plugin-sql"
import { IUpsertOptions } from "./upsert-options.interface"
import { IDeleteOptions } from "./delete-options.interface"
import { ISaveOptions } from "./save-options.interface"
import { ISelectOptions } from "./select-options.interface"
import { IUpdateOptions } from "./update-options.interface"

export interface IDatabaseAdapter {
	init(): Promise<void>
	close(): Promise<void>
	find<TEntity>(options: ISelectOptions<TEntity>): Promise<TEntity[]>
	findOne<TEntity>(options: ISelectOptions<TEntity>): Promise<TEntity | null>
	save<TEntity>(entity: ISaveOptions<TEntity>): Promise<QueryResult>
	update<TEntity>(options: IUpdateOptions<TEntity>): Promise<QueryResult>
	delete<TEntity>(options: IDeleteOptions<TEntity>): Promise<void>
	upsert<TEntity>(options: IUpsertOptions<TEntity>): Promise<QueryResult>
}
