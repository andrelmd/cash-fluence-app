import { QueryResult } from "@tauri-apps/plugin-sql"
import { DeleteOptions } from "./delete-options.interface"
import { SaveOptions } from "./save-options.interface"
import { SelectOptions } from "./select-options.interface"
import { SumOptions } from "./sum-options.interface"
import { TransactionRunner } from "./transaction-runner.interface"
import { UpdateOptions } from "./update-options.interface"
import { UpsertOptions } from "./upsert-options.interface"

export interface DatabaseService extends TransactionRunner {
	init(): Promise<void>
	close(): Promise<void>
	find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]>
	findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null>
	sum<TEntity>(options: SumOptions<TEntity>): Promise<number>
	save<TEntity>(entity: SaveOptions<TEntity>): Promise<QueryResult>
	update<TEntity>(options: UpdateOptions<TEntity>): Promise<QueryResult>
	delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void>
	upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<QueryResult>
}
