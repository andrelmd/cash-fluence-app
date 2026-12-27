import {
	Category,
	createCoreServices,
	type DatabaseAdapter,
	type DatabaseExecutor,
	DataMapper,
	type DeleteOptions,
	type Logger,
	type MutationResult,
	Planning,
	QueryBuilder,
	type SaveOptions,
	type SelectOptions,
	type SqlMigrationDatabase,
	SqlMigrationRunner,
	sqlMigrations,
	type SumOptions,
	Tables,
	type UpdateOptions,
	type UpsertOptions,
} from "@cash-fluence/core"
import { CoreServicesProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import type { SQLiteBindParams } from "expo-sqlite"
import { DatabaseSync, type SQLInputValue } from "node:sqlite"
import { toast } from "sonner-native"
import { CategoryCard } from "../../categories/components/category-card.component"
import { CategoryFormModal } from "../../categories/components/category-form-modal.component"
import { toSqliteNamedParameters } from "../../database/helpers/sqlite-named-parameters.helper"

jest.setTimeout(20000)

const toNodeParams = (params: SQLiteBindParams): Record<string, SQLInputValue> => {
	if (Array.isArray(params)) return {}
	const normalized: Record<string, SQLInputValue> = {}
	for (const [key, value] of Object.entries(params)) {
		normalized[key] = (typeof value === "boolean" ? Number(value) : value) as SQLInputValue
	}
	return normalized
}

class NodeSqliteTestAdapter implements DatabaseAdapter {
	private db: DatabaseSync | null = null
	private readonly dataMapper = new DataMapper()
	private readonly queryBuilder = new QueryBuilder(this.dataMapper)
	private readonly migrationRunner = new SqlMigrationRunner()

	async init(): Promise<void> {
		if (this.db) return
		const rawDb = new DatabaseSync(":memory:")
		rawDb.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;")

		const migrationDb: SqlMigrationDatabase = {
			exec: (sql: string) => rawDb.exec(sql),
			getUserVersion: () => {
				const row = rawDb.prepare("PRAGMA user_version;").get() as { user_version: number } | undefined
				return row?.user_version ?? 0
			},
			checkForeignKeys: () => rawDb.prepare("PRAGMA foreign_key_check;").all(),
		}

		await this.migrationRunner.run(migrationDb, sqlMigrations)
		rawDb.exec("PRAGMA foreign_keys = ON;")
		this.db = rawDb
	}

	async close(): Promise<void> {
		this.db?.close()
		this.db = null
	}

	getRawDatabase(): DatabaseSync {
		if (!this.db) throw new Error("Database not initialized")
		return this.db
	}

	find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> {
		return this.createExecutor().find(options)
	}

	findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		return this.createExecutor().findOne(options)
	}

	sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		return this.createExecutor().sum(options)
	}

	save<TEntity>(options: SaveOptions<TEntity>): Promise<MutationResult> {
		return this.createExecutor().save(options)
	}

	update<TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> {
		return this.createExecutor().update(options)
	}

	delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		return this.createExecutor().delete(options)
	}

	upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> {
		return this.createExecutor().upsert(options)
	}

	async runInTransaction<TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>): Promise<TResult> {
		const db = this.getRawDatabase()
		db.exec("BEGIN IMMEDIATE;")
		try {
			const result = await callback(this.createExecutor())
			db.exec("COMMIT;")
			return result
		} catch (error) {
			db.exec("ROLLBACK;")
			throw error
		}
	}

	private createExecutor(): DatabaseExecutor {
		const db = this.getRawDatabase()
		return {
			find: async <TEntity,>(options: SelectOptions<TEntity>): Promise<TEntity[]> => {
				const { query, values } = this.queryBuilder.buildSelectQuery(options)
				const rows = db.prepare(query).all(toNodeParams(toSqliteNamedParameters(values))) as Record<
					string,
					unknown
				>[]
				return rows.map((row) => this.dataMapper.transformToEntity<TEntity>(row))
			},
			findOne: async <TEntity,>(options: SelectOptions<TEntity>): Promise<TEntity | null> => {
				const { query, values } = this.queryBuilder.buildSelectQuery({ ...options, limit: 1 })
				const row = db.prepare(query).get(toNodeParams(toSqliteNamedParameters(values))) as
					| Record<string, unknown>
					| undefined
				return row ? this.dataMapper.transformToEntity<TEntity>(row) : null
			},
			sum: async <TEntity,>(options: SumOptions<TEntity>): Promise<number> => {
				const { query, values } = this.queryBuilder.buildSumQuery(options)
				const row = db.prepare(query).get(toNodeParams(toSqliteNamedParameters(values))) as
					| { total: number | null }
					| undefined
				return Number(row?.total ?? 0)
			},
			save: async <TEntity,>(options: SaveOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildInsertQuery(options)
				return this.runReturning(db, query, values)
			},
			update: async <TEntity,>(options: UpdateOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpdateQuery(options)
				return this.runReturning(db, query, values)
			},
			delete: async <TEntity,>(options: DeleteOptions<TEntity>): Promise<void> => {
				const { query, values } = this.queryBuilder.buildDeleteQuery(options)
				db.prepare(query).run(toNodeParams(toSqliteNamedParameters(values)))
			},
			upsert: async <TEntity,>(options: UpsertOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpsertQuery(options)
				return this.runReturning(db, query, values)
			},
		}
	}

	private runReturning(
		db: DatabaseSync,
		query: string,
		values: ReturnType<QueryBuilder["buildInsertQuery"]>["values"]
	): MutationResult {
		const rows = db.prepare(query).all(toNodeParams(toSqliteNamedParameters(values))) as Record<string, unknown>[]
		const firstId = rows[0]?.id
		return {
			rowsAffected: rows.length,
			lastInsertId: typeof firstId === "number" ? firstId : undefined,
		}
	}
}

const silentLogger: Logger = {
	info: jest.fn(),
	error: jest.fn(),
}

describe("CategoryFormModal & CategoryCard real SQLite constraints", () => {
	let adapter: NodeSqliteTestAdapter
	let queryClient: QueryClient

	beforeEach(async () => {
		jest.clearAllMocks()
		adapter = new NodeSqliteTestAdapter()
		await adapter.init()
		queryClient = new QueryClient({
			defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
		})
	})

	afterEach(async () => {
		queryClient.clear()
		await adapter.close()
	})

	it("clears monthly_limit to NULL in node:sqlite when CategoryFormModal monthlyLimit is cleared", async () => {
		const services = createCoreServices({ databaseAdapter: adapter, logger: silentLogger })
		const saved = await services.categoryService.save(
			new Category({ name: "Alimentação", color: "orange", monthlyLimit: 750 })
		)

		const onOpenChange = jest.fn()
		await render(
			<CoreServicesProvider services={services}>
				<QueryClientProvider client={queryClient}>
					<CategoryFormModal open category={saved} onOpenChange={onOpenChange} />
				</QueryClientProvider>
			</CoreServicesProvider>
		)

		await fireEvent.changeText(screen.getByLabelText("Limite mensal (R$)"), "")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(onOpenChange).toHaveBeenCalledWith(false)
		})

		const row = adapter
			.getRawDatabase()
			.prepare("SELECT id, name, monthly_limit FROM categories WHERE id = ?")
			.get(saved.id!) as { id: number; name: string; monthly_limit: number | null }

		expect(row.monthly_limit).toBeNull()
	})

	it("handles real SQLite FOREIGN KEY error when deleting a category linked to a planning", async () => {
		const services = createCoreServices({ databaseAdapter: adapter, logger: silentLogger })
		const savedCategory = await services.categoryService.save(
			new Category({ name: "Moradia", color: "blue", monthlyLimit: 1200 })
		)
		await adapter.save<Planning>({
			table: Tables.PLANNINGS,
			data: { categoryId: savedCategory.id!, amount: 1500, month: 3, year: 2026 },
		})

		await render(
			<CoreServicesProvider services={services}>
				<QueryClientProvider client={queryClient}>
					<CategoryCard category={savedCategory} spent={500} />
				</QueryClientProvider>
			</CoreServicesProvider>
		)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Moradia" }))
		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Não é possível excluir uma categoria vinculada a planejamentos.")
		})

		const stillExists = await services.categoryService.getById(savedCategory.id!)
		expect(stillExists?.name).toBe("Moradia")
	})
})
