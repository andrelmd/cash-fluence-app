import { UpsertOptionsWithoutTable } from "../types/upsert-options-without-table.type"
import { MutationResult } from "./mutation-result.interface"

export interface RepositoryUpsert<TEntity> {
	upsert(options: UpsertOptionsWithoutTable<TEntity>): Promise<MutationResult>
}
