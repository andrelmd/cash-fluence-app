import { DeleteOptions } from "./delete-options.interface"
import { MutationResult } from "./mutation-result.interface"
import { SaveOptions } from "./save-options.interface"
import { SelectOptions } from "./select-options.interface"
import { SumOptions } from "./sum-options.interface"
import { UpdateOptions } from "./update-options.interface"
import { UpsertOptions } from "./upsert-options.interface"

export interface DatabaseExecutor {
	find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]>
	findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null>
	sum<TEntity>(options: SumOptions<TEntity>): Promise<number>
	save<TEntity>(entity: SaveOptions<TEntity>): Promise<MutationResult>
	update<TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult>
	delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void>
	upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult>
}
