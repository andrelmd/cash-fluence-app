import { QueryResult } from "@tauri-apps/plugin-sql"
import { SaveOptionsWithoutTable } from "../types/save-options-without-table.type"

export interface RepositorySave<TEntity> {
	save(options: SaveOptionsWithoutTable<TEntity>): Promise<QueryResult>
}
