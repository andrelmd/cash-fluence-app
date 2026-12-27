import { QueryResult } from "@tauri-apps/plugin-sql"
import { UpsertOptionsWithoutTable } from "../types/upsert-options-without-table.type"

export interface RepositoryUpsert<TEntity> {
	upsert(options: UpsertOptionsWithoutTable<TEntity>): Promise<QueryResult>
}
