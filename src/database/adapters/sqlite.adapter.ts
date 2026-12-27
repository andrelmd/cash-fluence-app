import { invoke } from "@tauri-apps/api/core"
import Database, { QueryResult } from "@tauri-apps/plugin-sql"
import { Logger } from "../../logger/logger.service"
import { DataMapper } from "../helpers/data-mapper.helper"
import { QueryBuilder } from "../helpers/query-builder.helper"
import { DatabaseAdapter } from "../interfaces/database-adapter.interface"
import { DeleteOptions } from "../interfaces/delete-options.interface"
import { DatabaseInfo } from "../interfaces/database-info.interface"
import { SaveOptions } from "../interfaces/save-options.interface"
import { SelectOptions } from "../interfaces/select-options.interface"
import { SumOptions } from "../interfaces/sum-options.interface"
import { UpdateOptions } from "../interfaces/update-options.interface"
import { UpsertOptions } from "../interfaces/upsert-options.interface"
import { QueryParameter } from "../types/query-parameter.type"

export class SqliteAdapter implements DatabaseAdapter {
	private database: Database | null = null
	private databaseUrl: string | null = null
	private initPromise: Promise<void> | null = null
	private readonly dataMapper = new DataMapper()
	private readonly queryBuilder = new QueryBuilder(this.dataMapper)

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

		Logger.info(`Initializing sqlite connection to ${databaseInfo.path}`)
		const database = await Database.load(databaseInfo.url)

		this.database = database
		this.databaseUrl = databaseInfo.url
		Logger.info(`Sqlite connection initialized in ${Date.now() - startTime}ms`)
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
		const rawEntities = await this.selectRaw(options)
		return rawEntities.map((entity) => this.dataMapper.transformToEntity<TEntity>(entity))
	}

	async findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		const rawEntities = await this.selectRaw({ ...options, limit: 1 })

		if (rawEntities.length === 0) return null

		return this.dataMapper.transformToEntity<TEntity>(rawEntities[0])
	}

	async sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		const db = this.getDB()
		const { query, values } = this.queryBuilder.buildSumQuery(options)
		const rawResult = await this.executeLoggedQuery<{ total: number | null }[]>(db, query, values)

		return Number(rawResult[0]?.total ?? 0)
	}

	async save<TEntity>(options: SaveOptions<TEntity>): Promise<QueryResult> {
		const db = this.getDB()
		const { query, values } = this.queryBuilder.buildInsertQuery(options)
		return this.executeLoggedMutation(db, query, values)
	}

	async update<TEntity>(options: UpdateOptions<TEntity>): Promise<QueryResult> {
		const db = this.getDB()
		const { query, values } = this.queryBuilder.buildUpdateQuery(options)
		return this.executeLoggedMutation(db, query, values)
	}

	async delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		const db = this.getDB()
		const { query, values } = this.queryBuilder.buildDeleteQuery(options)
		await this.executeLoggedMutation(db, query, values)
	}

	async upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<QueryResult> {
		const db = this.getDB()
		const { query, values } = this.queryBuilder.buildUpsertQuery(options)
		return this.executeLoggedMutation(db, query, values)
	}

	async runInTransaction<TResult>(callback: () => Promise<TResult>): Promise<TResult> {
		const db = this.getDB()

		await this.executeLoggedMutation(db, "BEGIN TRANSACTION", [])

		try {
			const result = await callback()
			await this.executeLoggedMutation(db, "COMMIT", [])
			return result
		} catch (error) {
			try {
				await this.executeLoggedMutation(db, "ROLLBACK", [])
			} catch (rollbackError) {
				Logger.error("SqliteAdapter: Error rolling back transaction", rollbackError)
			}
			throw error
		}
	}

	private async selectRaw<TEntity>(options: SelectOptions<TEntity>): Promise<Record<string, unknown>[]> {
		const db = this.getDB()
		const { query, values } = this.queryBuilder.buildSelectQuery(options)
		return this.executeLoggedQuery<Record<string, unknown>[]>(db, query, values)
	}

	private getDB(): Database {
		if (!this.database) {
			throw new Error("Database not initialized. Call init() first.")
		}
		return this.database
	}

	private logQuery(query: string, values: QueryParameter[]): void {
		Logger.info(`Executing query: ${query}`)
		Logger.info(`With values: ${JSON.stringify(values)}\n`)
	}

	private async executeLoggedQuery<T>(db: Database, query: string, values: QueryParameter[]): Promise<T> {
		return this.executeLogged(() => db.select<T>(query, values), "query", query, values)
	}

	private async executeLoggedMutation(db: Database, query: string, values: QueryParameter[]): Promise<QueryResult> {
		return this.executeLogged(() => db.execute(query, values), "mutation", query, values)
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
			Logger.error(`SqliteAdapter: Error executing ${operationName}`, error)
			throw error
		}
	}
}
