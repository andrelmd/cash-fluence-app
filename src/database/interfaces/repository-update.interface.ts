import { QueryResult } from "@tauri-apps/plugin-sql"
import { TUpdateOptionsWithoutTable } from "../types/update-options-without-table.type"

export interface IRepositoryUpdate<TEntity> {
	update(options: TUpdateOptionsWithoutTable<TEntity>): Promise<QueryResult>
}
