import { QueryResult } from "@tauri-apps/plugin-sql"
import { UpdateOptionsWithoutTable } from "../types/update-options-without-table.type"

export interface RepositoryUpdate<TEntity> {
	update(options: UpdateOptionsWithoutTable<TEntity>): Promise<QueryResult>
}
