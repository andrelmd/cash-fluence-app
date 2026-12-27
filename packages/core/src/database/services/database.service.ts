import { DatabaseAdapter } from "../interfaces/database-adapter.interface"
import { DatabaseExecutor } from "../interfaces/database-executor.interface"
import { DatabaseService } from "../interfaces/database-service.interface"
import { DeleteOptions } from "../interfaces/delete-options.interface"
import { MutationResult } from "../interfaces/mutation-result.interface"
import { SaveOptions } from "../interfaces/save-options.interface"
import { SelectOptions } from "../interfaces/select-options.interface"
import { SumOptions } from "../interfaces/sum-options.interface"
import { UpdateOptions } from "../interfaces/update-options.interface"
import { UpsertOptions } from "../interfaces/upsert-options.interface"

export class DatabaseServiceImpl implements DatabaseService {
	constructor(private readonly databaseAdapter: DatabaseAdapter) {}

	init(): Promise<void> {
		return this.databaseAdapter.init()
	}

	close(): Promise<void> {
		return this.databaseAdapter.close()
	}

	find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> {
		return this.databaseAdapter.find(options)
	}

	save<TEntity>(entity: SaveOptions<TEntity>): Promise<MutationResult> {
		return this.databaseAdapter.save(entity)
	}

	findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		return this.databaseAdapter.findOne(options)
	}

	sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		return this.databaseAdapter.sum(options)
	}

	delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		return this.databaseAdapter.delete(options)
	}

	update<TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> {
		return this.databaseAdapter.update(options)
	}

	upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> {
		return this.databaseAdapter.upsert(options)
	}

	runInTransaction<TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>): Promise<TResult> {
		return this.databaseAdapter.runInTransaction(callback)
	}
}
