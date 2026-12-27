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
import { Where } from "../types/where.type"

export class SqliteAdapter implements DatabaseAdapter {
	private database: Database | null = null
	private databaseUrl: string | null = null
	private initPromise: Promise<void> | null = null
	private readonly queryBuilder = new QueryBuilder()
	private readonly dataMapper = new DataMapper()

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
		const db = this.getDB()

		const rawHere = this.dataMapper.transformToRaw(options.where)
		const rawOrderBy = this.dataMapper.transformToRaw(options.orderBy)
		const { query, values } = this.queryBuilder.buildSelectQuery({
			...options,
			where: rawHere,
			orderBy: rawOrderBy,
		})

		const rawEntities: any[] = await this.executeLoggedQuery(db, query, values)

		return rawEntities.map((entity) => this.dataMapper.transformToEntity<TEntity>(entity))
	}

	async sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		const db = this.getDB()

		const rawWhere = this.dataMapper.transformToRaw(options.where)
		const { query, values } = this.queryBuilder.buildSumQuery({
			...options,
			where: rawWhere as Where<TEntity>,
		})

		const rawResult = await this.executeLoggedQuery<{ total: number | null }[]>(db, query, values)

		return Number(rawResult[0]?.total ?? 0)
	}

	async save<TEntity>(options: SaveOptions<TEntity>): Promise<QueryResult> {
		const db = this.getDB()

		const rawData = this.dataMapper.transformToRaw(options.data)
		const { query, values } = this.queryBuilder.buildInsertQuery({
			...options,
			data: rawData,
		})

		const result = await this.executeLoggedMutation(db, query, values)

		return result
	}

	async findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		const db = this.getDB()

		const rawWhere = this.dataMapper.transformToRaw(options.where)
		const rawOrderBy = this.dataMapper.transformToRaw(options.orderBy)
		const { query, values } = this.queryBuilder.buildSelectQuery({
			...options,
			where: rawWhere,
			orderBy: rawOrderBy,
			limit: 1,
		})

		const rawEntities: any[] = await this.executeLoggedQuery(db, query, values)

		if (rawEntities.length === 0) return null

		return rawEntities.map((entity) => this.dataMapper.transformToEntity<TEntity>(entity))[0]
	}

	async update<TEntity>(options: UpdateOptions<TEntity>): Promise<QueryResult> {
		const db = this.getDB()

		const rawData = this.dataMapper.transformToRaw(options.data)
		const rawWhere = this.dataMapper.transformToRaw(options.where || {})
		const { query, values } = this.queryBuilder.buildUpdateQuery({
			...options,
			data: rawData,
			where: rawWhere,
		})

		return await this.executeLoggedMutation(db, query, values)
	}

	async delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		const db = this.getDB()
		const rawWhere = this.dataMapper.transformToRaw(options.where || {})
		const { query, values } = this.queryBuilder.buildDeleteQuery({
			...options,
			where: rawWhere,
		})

		await this.executeLoggedMutation(db, query, values)
	}

	private getDB(): Database {
		if (!this.database) {
			throw new Error("Database not initialized. Call init() first.")
		}
		return this.database
	}

	private logQuery(query: string, values: any[]): void {
		Logger.info(`Executing query: ${query}`)
		Logger.info(`With values: ${JSON.stringify(values)}\n`)
	}

	private async executeLoggedQuery<T>(db: Database, query: string, values: any[]): Promise<T> {
		try {
			this.logQuery(query, values)
			const result = await db.select<T>(query, values)
			return result
		} catch (error) {
			Logger.error("SqlAdapter: Error executing query", error)
			throw error
		}
	}

	private async executeLoggedMutation(db: Database, query: string, values: any[]): Promise<QueryResult> {
		try {
			this.logQuery(query, values)
			const result = await db.execute(query, values)
			return result
		} catch (error) {
			Logger.error("SqlAdapter: Error executing mutation", error)
			throw error
		}
	}

	async upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<QueryResult> {
		const db = this.getDB()

		const rawData = this.dataMapper.transformToRaw(options.data)
		const rawWhere = this.dataMapper.transformToRaw(options.where)
		const rawConflictTarget = this.dataMapper.transformToRaw(
			options.conflictTarget.reduce((acc, key) => ({ ...acc, [key]: null }), {})
		)

		const { query, values } = this.queryBuilder.buildUpsertQuery({
			...options,
			data: rawData,
			where: rawWhere,
			conflictTarget: Object.keys(rawConflictTarget),
		})

		return await this.executeLoggedMutation(db, query, values)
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
}
