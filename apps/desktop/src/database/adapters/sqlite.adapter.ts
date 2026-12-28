import {
	DataMapper,
	DatabaseAdapter,
	DatabaseExecutor,
	DeleteOptions,
	Logger,
	MutationResult,
	QueryBuilder,
	QueryParameter,
	SaveOptions,
	SelectOptions,
	SumOptions,
	UpdateOptions,
	UpsertOptions,
} from "@cash-fluence/core"
import { invoke } from "@tauri-apps/api/core"
import Database from "@tauri-apps/plugin-sql"
import { DatabaseInfo } from "../interfaces/database-info.interface"

interface SqlRunner {
	select<T>(query: string, values: QueryParameter[]): Promise<T>
	execute(query: string, values: QueryParameter[]): Promise<MutationResult>
}

export class SqliteAdapter implements DatabaseAdapter {
	private database: Database | null = null
	private databaseUrl: string | null = null
	private initPromise: Promise<void> | null = null
	private txQueue: Promise<void> = Promise.resolve()
	private readonly dataMapper = new DataMapper()
	private readonly queryBuilder = new QueryBuilder(this.dataMapper)

	constructor(private readonly logger: Logger) {}

	async init(): Promise<void> {
		if (this.database) return
		if (this.initPromise) return this.initPromise

		this.initPromise = this.initialize().catch((error) => {
			this.initPromise = null
			throw error
		})

		return this.initPromise
	}

	private async initialize(): Promise<void> {
		const startTime = Date.now()
		const databaseInfo = await invoke<DatabaseInfo>("get_database_info")
		await invoke("ensure_database_directory")

		this.logger.info(`Initializing sqlite connection to ${databaseInfo.path}`)
		const database = await Database.load(databaseInfo.url)
		await database.execute("PRAGMA foreign_keys = ON;")

		this.database = database
		this.databaseUrl = databaseInfo.url
		this.logger.info(`Sqlite connection initialized in ${Date.now() - startTime}ms`)
	}

	async close(): Promise<void> {
		const pendingInit = this.initPromise
		if (pendingInit) {
			try {
				await pendingInit
			} catch {
				// A failed initialization leaves no connection to close.
			}
		}

		await this.txQueue.catch(() => undefined)

		const database = this.database
		const databaseUrl = this.databaseUrl

		this.database = null
		this.databaseUrl = null
		this.initPromise = null

		if (database && databaseUrl) {
			await database.close(databaseUrl)
		}
	}

	async find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> {
		return this.createPoolExecutor().find(options)
	}

	async findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		return this.createPoolExecutor().findOne(options)
	}

	async sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		return this.createPoolExecutor().sum(options)
	}

	async save<TEntity>(options: SaveOptions<TEntity>): Promise<MutationResult> {
		return this.createPoolExecutor().save(options)
	}

	async update<TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> {
		return this.createPoolExecutor().update(options)
	}

	async delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		return this.createPoolExecutor().delete(options)
	}

	async upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> {
		return this.createPoolExecutor().upsert(options)
	}

	async runInTransaction<TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>): Promise<TResult> {
		this.getDB()

		const run = async (): Promise<TResult> => {
			const txId = await invoke<string>("begin_sql_transaction")
			const txExecutor = this.createTxExecutor(txId)

			try {
				const result = await callback(txExecutor)
				await invoke("commit_sql_transaction", { txId })
				return result
			} catch (error) {
				try {
					await invoke("rollback_sql_transaction", { txId })
				} catch (rollbackError) {
					this.logger.error("SqliteAdapter: Error rolling back transaction", rollbackError)
				}
				throw error
			}
		}

		const next = this.txQueue.then(run, run)
		this.txQueue = next.then(
			() => undefined,
			() => undefined
		)

		return next
	}

	private createPoolExecutor(): DatabaseExecutor {
		const db = this.getDB()
		return this.createExecutor({
			select: <T>(query: string, values: QueryParameter[]) => db.select<T>(query, values),
			execute: async (query: string, values: QueryParameter[]) => {
				const result = await db.execute(query, values)
				return {
					rowsAffected: result.rowsAffected,
					lastInsertId: result.lastInsertId,
				}
			},
		})
	}

	private createTxExecutor(txId: string): DatabaseExecutor {
		return this.createExecutor({
			select: <T>(query: string, values: QueryParameter[]) => invoke<T>("tx_select", { txId, query, values }),
			execute: (query: string, values: QueryParameter[]) =>
				invoke<MutationResult>("tx_execute", { txId, query, values }),
		})
	}

	private createExecutor(runner: SqlRunner): DatabaseExecutor {
		return {
			find: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> => {
				const { query, values } = this.queryBuilder.buildSelectQuery(options)
				const rawEntities = await this.executeLogged(
					() => runner.select<Record<string, unknown>[]>(query, values),
					"query",
					query,
					values
				)
				return rawEntities.map((entity) => this.dataMapper.transformToEntity<TEntity>(entity))
			},
			findOne: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> => {
				const { query, values } = this.queryBuilder.buildSelectQuery({ ...options, limit: 1 })
				const rawEntities = await this.executeLogged(
					() => runner.select<Record<string, unknown>[]>(query, values),
					"query",
					query,
					values
				)

				if (rawEntities.length === 0) return null
				return this.dataMapper.transformToEntity<TEntity>(rawEntities[0])
			},
			sum: async <TEntity>(options: SumOptions<TEntity>): Promise<number> => {
				const { query, values } = this.queryBuilder.buildSumQuery(options)
				const rawResult = await this.executeLogged(
					() => runner.select<{ total: number | null }[]>(query, values),
					"query",
					query,
					values
				)
				return Number(rawResult[0]?.total ?? 0)
			},
			save: async <TEntity>(options: SaveOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildInsertQuery(options)
				return this.executeLogged(() => runner.execute(query, values), "mutation", query, values)
			},
			update: async <TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpdateQuery(options)
				return this.executeLogged(() => runner.execute(query, values), "mutation", query, values)
			},
			delete: async <TEntity>(options: DeleteOptions<TEntity>): Promise<void> => {
				const { query, values } = this.queryBuilder.buildDeleteQuery(options)
				await this.executeLogged(() => runner.execute(query, values), "mutation", query, values)
			},
			upsert: async <TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpsertQuery(options)
				return this.executeLogged(() => runner.execute(query, values), "mutation", query, values)
			},
		}
	}

	private getDB(): Database {
		if (!this.database) {
			throw new Error("Database not initialized. Call init() first.")
		}
		return this.database
	}

	private logQuery(query: string, values: QueryParameter[]): void {
		this.logger.info(`Executing query: ${query}`)
		this.logger.info(`With values: ${JSON.stringify(values)}\n`)
	}

	private async executeLogged<T>(
		operation: () => Promise<T>,
		operationName: string,
		query: string,
		values: QueryParameter[]
	): Promise<T> {
		try {
			this.logQuery(query, values)
			return await operation()
		} catch (error) {
			this.logger.error(`SqliteAdapter: Error executing ${operationName}`, error)
			throw error
		}
	}
}
