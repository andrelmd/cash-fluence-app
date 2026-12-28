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
	SqlMigrationDatabase,
	SqlMigrationRunner,
	SumOptions,
	UpdateOptions,
	UpsertOptions,
	sqlMigrations,
} from "@cash-fluence/core"
import { type SQLiteDatabase, openDatabaseAsync } from "expo-sqlite"
import { toSqliteNamedParameters } from "../helpers/sqlite-named-parameters.helper"

type SqliteQueryHandle = Pick<SQLiteDatabase, "getAllAsync" | "getFirstAsync" | "runAsync">

export class ExpoSqliteAdapter implements DatabaseAdapter {
	private database: SQLiteDatabase | null = null
	private initPromise: Promise<void> | null = null
	private txQueue: Promise<void> = Promise.resolve()
	private readonly dataMapper = new DataMapper()
	private readonly queryBuilder = new QueryBuilder(this.dataMapper)

	constructor(
		private readonly logger: Logger,
		private readonly openDatabase: () => Promise<SQLiteDatabase> = () => openDatabaseAsync("cash_fluence.db"),
		private readonly migrationRunner: SqlMigrationRunner = new SqlMigrationRunner()
	) {}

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
		this.logger.info("Initializing mobile sqlite connection")

		const database = await this.openDatabase()
		try {
			await database.execAsync("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;")
			await this.migrationRunner.run(this.createMigrationDatabase(database), sqlMigrations)
			await database.execAsync("PRAGMA foreign_keys = ON;")
		} catch (error) {
			await database.closeAsync().catch(() => undefined)
			throw error
		}

		this.database = database
		this.logger.info(`Mobile sqlite connection initialized in ${Date.now() - startTime}ms`)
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
		this.database = null
		this.initPromise = null

		if (database) {
			await database.closeAsync()
		}
	}

	async find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> {
		return this.createExecutor(this.getDB()).find(options)
	}

	async findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		return this.createExecutor(this.getDB()).findOne(options)
	}

	async sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		return this.createExecutor(this.getDB()).sum(options)
	}

	async save<TEntity>(options: SaveOptions<TEntity>): Promise<MutationResult> {
		return this.createExecutor(this.getDB()).save(options)
	}

	async update<TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> {
		return this.createExecutor(this.getDB()).update(options)
	}

	async delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		return this.createExecutor(this.getDB()).delete(options)
	}

	async upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> {
		return this.createExecutor(this.getDB()).upsert(options)
	}

	async runInTransaction<TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>): Promise<TResult> {
		this.getDB()

		const run = async (): Promise<TResult> => {
			const db = this.getDB()
			let result: TResult | undefined
			let completed = false

			await db.withExclusiveTransactionAsync(async (txn) => {
				result = await callback(this.createExecutor(txn))
				completed = true
			})

			if (!completed) {
				throw new Error("Transaction did not complete.")
			}

			return result as TResult
		}

		const next = this.txQueue.then(run, run)
		this.txQueue = next.then(
			() => undefined,
			() => undefined
		)

		return next
	}

	private createMigrationDatabase(db: SQLiteDatabase): SqlMigrationDatabase {
		return {
			exec: (sql: string) => db.execAsync(sql),
			getUserVersion: async () => {
				const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version;")
				return row?.user_version ?? 0
			},
			checkForeignKeys: () => db.getAllAsync("PRAGMA foreign_key_check;"),
		}
	}

	private createExecutor(handle: SqliteQueryHandle): DatabaseExecutor {
		return {
			find: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> => {
				const { query, values } = this.queryBuilder.buildSelectQuery(options)
				const params = toSqliteNamedParameters(values)
				const rawEntities = await this.executeLogged(
					() => handle.getAllAsync<Record<string, unknown>>(query, params),
					"query",
					query,
					values
				)
				return rawEntities.map((entity) => this.dataMapper.transformToEntity<TEntity>(entity))
			},
			findOne: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> => {
				const { query, values } = this.queryBuilder.buildSelectQuery({ ...options, limit: 1 })
				const params = toSqliteNamedParameters(values)
				const rawEntity = await this.executeLogged(
					() => handle.getFirstAsync<Record<string, unknown>>(query, params),
					"query",
					query,
					values
				)

				if (!rawEntity) return null
				return this.dataMapper.transformToEntity<TEntity>(rawEntity)
			},
			sum: async <TEntity>(options: SumOptions<TEntity>): Promise<number> => {
				const { query, values } = this.queryBuilder.buildSumQuery(options)
				const params = toSqliteNamedParameters(values)
				const rawResult = await this.executeLogged(
					() => handle.getFirstAsync<{ total: number | null }>(query, params),
					"query",
					query,
					values
				)
				return Number(rawResult?.total ?? 0)
			},
			save: async <TEntity>(options: SaveOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildInsertQuery(options)
				return this.executeReturningMutation(handle, query, values)
			},
			update: async <TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpdateQuery(options)
				return this.executeReturningMutation(handle, query, values)
			},
			delete: async <TEntity>(options: DeleteOptions<TEntity>): Promise<void> => {
				const { query, values } = this.queryBuilder.buildDeleteQuery(options)
				const params = toSqliteNamedParameters(values)
				await this.executeLogged(() => handle.runAsync(query, params), "mutation", query, values)
			},
			upsert: async <TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpsertQuery(options)
				return this.executeReturningMutation(handle, query, values)
			},
		}
	}

	private async executeReturningMutation(
		handle: SqliteQueryHandle,
		query: string,
		values: QueryParameter[]
	): Promise<MutationResult> {
		const params = toSqliteNamedParameters(values)
		const rows = await this.executeLogged(
			() => handle.getAllAsync<Record<string, unknown>>(query, params),
			"mutation",
			query,
			values
		)
		const firstId = rows[0]?.id

		return {
			rowsAffected: rows.length,
			lastInsertId: typeof firstId === "number" ? firstId : undefined,
		}
	}

	private getDB(): SQLiteDatabase {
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
			this.logger.error(`ExpoSqliteAdapter: Error executing ${operationName}`, error)
			throw error
		}
	}
}
