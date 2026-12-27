import { SaveOptionsWithoutTable } from "../types/save-options-without-table.type"
import { MutationResult } from "./mutation-result.interface"

export interface RepositorySave<TEntity> {
	save(options: SaveOptionsWithoutTable<TEntity>): Promise<MutationResult>
}
