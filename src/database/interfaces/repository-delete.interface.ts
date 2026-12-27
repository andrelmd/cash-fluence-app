import { DeleteOptionsWithoutTable } from "../types/delete-options-without-table.type"

export interface RepositoryDelete<TEntity> {
	delete(options: DeleteOptionsWithoutTable<TEntity>): Promise<void>
}
