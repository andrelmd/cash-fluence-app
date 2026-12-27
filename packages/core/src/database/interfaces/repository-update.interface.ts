import { UpdateOptionsWithoutTable } from "../types/update-options-without-table.type"
import { MutationResult } from "./mutation-result.interface"

export interface RepositoryUpdate<TEntity> {
	update(options: UpdateOptionsWithoutTable<TEntity>): Promise<MutationResult>
}
