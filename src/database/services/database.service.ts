import { QueryResult } from "@tauri-apps/plugin-sql"
import { DatabaseAdapter } from "../interfaces/database-adapter.interface"
import { DatabaseService } from "../interfaces/database-service.interface"
import { DeleteOptions } from "../interfaces/delete-options.interface"
import { SaveOptions } from "../interfaces/save-options.interface"
import { SelectOptions } from "../interfaces/select-options.interface"
import { SumOptions } from "../interfaces/sum-options.interface"
import { UpdateOptions } from "../interfaces/update-options.interface"
import { UpsertOptions } from "../interfaces/upsert-options.interface"

export class DatabaseServiceImpl implements DatabaseService {
	private databaseAdapter: DatabaseAdapter

	constructor(databaseAdapter: DatabaseAdapter) {
		this.databaseAdapter = databaseAdapter
	}

	async init() {
		await this.databaseAdapter.init()
	}

	async close() {
		await this.databaseAdapter.close()
	}

	async find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> {
		return await this.databaseAdapter.find<TEntity>(options)
	}

	async save<TEntity>(entity: SaveOptions<TEntity>): Promise<QueryResult> {
		return await this.databaseAdapter.save<TEntity>(entity)
	}

	async findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		return await this.databaseAdapter.findOne<TEntity>(options)
	}

	async sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		return await this.databaseAdapter.sum<TEntity>(options)
	}

	async delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		return await this.databaseAdapter.delete<TEntity>(options)
	}

	async update<TEntity>(options: UpdateOptions<TEntity>): Promise<QueryResult> {
		return await this.databaseAdapter.update<TEntity>(options)
	}

	async upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<QueryResult> {
		return await this.databaseAdapter.upsert<TEntity>(options)
	}

	runInTransaction<TResult>(callback: () => Promise<TResult>): Promise<TResult> {
		return this.databaseAdapter.runInTransaction(callback)
	}
}
