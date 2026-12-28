import {
	type BackupPayload,
	type Category,
	createCoreServices,
	type DatabaseAdapter,
	type DatabaseExecutor,
	DataMapper,
	type DeleteOptions,
	type Logger,
	type MutationResult,
	QueryBuilder,
	type SaveOptions,
	type SelectOptions,
	type SqlMigrationDatabase,
	SqlMigrationRunner,
	sqlMigrations,
	type SumOptions,
	Tables,
	type Transaction,
	TransactionType,
	type UpdateOptions,
	type UpsertOptions,
} from "@cash-fluence/core"
import { CoreServicesProvider, PeriodFilterProvider, useDashboardData } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import * as DocumentPicker from "expo-document-picker"
import { File } from "expo-file-system"
import type { SQLiteBindParams } from "expo-sqlite"
import { DatabaseSync, type SQLInputValue } from "node:sqlite"
import { View } from "react-native"
import { toast } from "sonner-native"
import { ThemeProvider } from "../../contexts/theme.context"
import { DashboardPage } from "../../dashboard/pages/dashboard.page"
import { toSqliteNamedParameters } from "../../database/helpers/sqlite-named-parameters.helper"
import { BackupSettingsCard } from "../../settings/components/backup-settings-card.component"

dayjs.locale("pt-br")
jest.setTimeout(30000)

const toNodeParams = (params: SQLiteBindParams): Record<string, SQLInputValue> => {
	if (Array.isArray(params)) return {}
	const normalized: Record<string, SQLInputValue> = {}
	for (const [key, value] of Object.entries(params)) {
		normalized[key] = (typeof value === "boolean" ? Number(value) : value) as SQLInputValue
	}
	return normalized
}

class NodeSqliteDatabaseAdapter implements DatabaseAdapter {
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
		if (!this.db) {
			throw new Error("Database not initialized. Call init() first.")
		}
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
				const params = toNodeParams(toSqliteNamedParameters(values))
				const rows = db.prepare(query).all(params) as Record<string, unknown>[]
				return rows.map((row) => this.dataMapper.transformToEntity<TEntity>(row))
			},
			findOne: async <TEntity,>(options: SelectOptions<TEntity>): Promise<TEntity | null> => {
				const { query, values } = this.queryBuilder.buildSelectQuery({ ...options, limit: 1 })
				const params = toNodeParams(toSqliteNamedParameters(values))
				const row = db.prepare(query).get(params) as Record<string, unknown> | undefined
				return row ? this.dataMapper.transformToEntity<TEntity>(row) : null
			},
			sum: async <TEntity,>(options: SumOptions<TEntity>): Promise<number> => {
				const { query, values } = this.queryBuilder.buildSumQuery(options)
				const params = toNodeParams(toSqliteNamedParameters(values))
				const row = db.prepare(query).get(params) as { total: number | null } | undefined
				return Number(row?.total ?? 0)
			},
			save: async <TEntity,>(options: SaveOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildInsertQuery(options)
				return this.runReturningMutation(db, query, values)
			},
			update: async <TEntity,>(options: UpdateOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpdateQuery(options)
				return this.runReturningMutation(db, query, values)
			},
			delete: async <TEntity,>(options: DeleteOptions<TEntity>): Promise<void> => {
				const { query, values } = this.queryBuilder.buildDeleteQuery(options)
				const params = toNodeParams(toSqliteNamedParameters(values))
				db.prepare(query).run(params)
			},
			upsert: async <TEntity,>(options: UpsertOptions<TEntity>): Promise<MutationResult> => {
				const { query, values } = this.queryBuilder.buildUpsertQuery(options)
				return this.runReturningMutation(db, query, values)
			},
		}
	}

	private runReturningMutation(
		db: DatabaseSync,
		query: string,
		values: ReturnType<QueryBuilder["buildInsertQuery"]>["values"]
	): MutationResult {
		const params = toNodeParams(toSqliteNamedParameters(values))
		const rows = db.prepare(query).all(params) as Record<string, unknown>[]
		const firstId = rows[0]?.id

		return {
			rowsAffected: rows.length,
			lastInsertId: typeof firstId === "number" ? firstId : undefined,
		}
	}
}

const createSilentLogger = (): Logger => ({
	info: jest.fn(),
	error: jest.fn(),
})

const buildDesktopBackupPayload = (baseMonth: dayjs.Dayjs): BackupPayload => {
	const previousMonth = baseMonth.subtract(1, "month")
	const nextMonth = baseMonth.add(1, "month")

	return {
		format: "cash-fluence-backup",
		version: 1,
		exportedAt: baseMonth.date(15).hour(12).minute(0).second(0).millisecond(0).toISOString(),
		data: {
			categories: [
				{ id: 1, name: "Alimentação", color: "orange", monthlyLimit: 400 },
				{ id: 2, name: "Eletrônicos", color: "blue", monthlyLimit: 500 },
				{ id: 3, name: "Salário", color: "emerald", monthlyLimit: null },
			],
			transactions: [
				{
					id: 101,
					description: "Salário Anterior",
					amount: 5000.0,
					type: TransactionType.INCOME,
					createDate: previousMonth.date(5).hour(10).toISOString(),
					dueDate: previousMonth.date(5).hour(10).toISOString(),
					paymentDate: previousMonth.date(5).hour(12).toISOString(),
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: "PIX",
					categoryId: null,
				},
				{
					id: 102,
					description: "Mercado Anterior",
					amount: 1200.0,
					type: TransactionType.EXPENSE,
					createDate: previousMonth.date(10).hour(10).toISOString(),
					dueDate: previousMonth.date(10).hour(10).toISOString(),
					paymentDate: previousMonth.date(10).hour(14).toISOString(),
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: "Cartão de débito",
					categoryId: null,
				},
				{
					id: 103,
					description: "Conta atrasada",
					amount: 95.3,
					type: TransactionType.EXPENSE,
					createDate: previousMonth.date(20).hour(10).toISOString(),
					dueDate: previousMonth.date(20).hour(10).toISOString(),
					paymentDate: null,
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: "Boleto",
					categoryId: null,
				},
				{
					id: 104,
					description: "Salário Mês",
					amount: 4500.25,
					type: TransactionType.INCOME,
					createDate: baseMonth.date(5).hour(9).toISOString(),
					dueDate: baseMonth.date(5).hour(9).toISOString(),
					paymentDate: baseMonth.date(5).hour(10).toISOString(),
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: "PIX",
					categoryId: null,
				},
				{
					id: 105,
					description: "Freelance",
					amount: 850.5,
					type: TransactionType.INCOME,
					createDate: baseMonth.date(10).hour(9).toISOString(),
					dueDate: baseMonth.date(25).hour(9).toISOString(),
					paymentDate: null,
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: "PIX",
					categoryId: null,
				},
				{
					id: 106,
					description: "Supermercado",
					amount: 320.45,
					type: TransactionType.EXPENSE,
					createDate: baseMonth.date(3).hour(11).toISOString(),
					dueDate: baseMonth.date(3).hour(11).toISOString(),
					paymentDate: baseMonth.date(3).hour(12).toISOString(),
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: "Cartão de débito",
					categoryId: null,
				},
				{
					id: 107,
					description: "Notebook 1/3",
					amount: 410.15,
					type: TransactionType.EXPENSE,
					createDate: baseMonth.date(12).hour(15).toISOString(),
					dueDate: baseMonth.date(12).hour(15).toISOString(),
					paymentDate: null,
					currentInstallment: 1,
					installments: 3,
					installmentCode: "inst-notebook",
					paymentMethod: "Cartão de crédito",
					categoryId: null,
				},
				{
					id: 108,
					description: "Notebook 2/3",
					amount: 410.15,
					type: TransactionType.EXPENSE,
					createDate: nextMonth.date(12).hour(15).toISOString(),
					dueDate: nextMonth.date(12).hour(15).toISOString(),
					paymentDate: null,
					currentInstallment: 2,
					installments: 3,
					installmentCode: "inst-notebook",
					paymentMethod: "Cartão de crédito",
					categoryId: null,
				},
			],
			transactionCategories: [
				{ transactionId: 101, categoryId: 3 },
				{ transactionId: 102, categoryId: 1 },
				{ transactionId: 103, categoryId: 1 },
				{ transactionId: 104, categoryId: 3 },
				{ transactionId: 105, categoryId: 3 },
				{ transactionId: 106, categoryId: 1 },
				{ transactionId: 107, categoryId: 2 },
				{ transactionId: 108, categoryId: 2 },
			],
			plannings: [
				{
					id: 1,
					categoryId: 1,
					amount: 300.0,
					month: baseMonth.month(),
					year: baseMonth.year(),
				},
			],
			recurrences: [
				{
					id: 1,
					description: "Internet Fibra",
					amount: 119.9,
					type: TransactionType.EXPENSE,
					createDate: baseMonth.date(1).hour(8).toISOString(),
					dueDate: baseMonth.date(15).hour(8).toISOString(),
					nextExecutionDate: nextMonth.date(15).hour(8).toISOString(),
					categoryId: null,
				},
			],
			recurrenceCategories: [{ recurrenceId: 1, categoryId: 2 }],
		},
	}
}

type DashboardSnapshot = ReturnType<typeof useDashboardData>

const DashboardDataProbe = ({ onSnapshot }: { onSnapshot: (snapshot: DashboardSnapshot) => void }) => {
	const data = useDashboardData()
	onSnapshot(data)
	return null
}

describe("Desktop backup import -> Dashboard SQLite parity integration", () => {
	let adapter: NodeSqliteDatabaseAdapter
	let queryClient: QueryClient

	beforeEach(async () => {
		jest.clearAllMocks()
		adapter = new NodeSqliteDatabaseAdapter()
		await adapter.init()

		queryClient = new QueryClient({
			defaultOptions: {
				queries: { retry: false, gcTime: 0 },
				mutations: { gcTime: 0 },
			},
		})
	})

	afterEach(async () => {
		queryClient.clear()
		await adapter.close()
	})

	it("imports a realistic Desktop JSON backup via BackupSettingsCard + MobileBackupService into node:sqlite and renders cent-exact Dashboard parity", async () => {
		const baseMonth = dayjs().startOf("month")
		const coreServices = createCoreServices({
			databaseAdapter: adapter,
			logger: createSilentLogger(),
			now: () => baseMonth.date(15),
		})

		// Seed pre-existing records to verify BackupSettingsCard import atomically replaces existing data
		await adapter.save<Category>({
			table: Tables.CATEGORIES,
			data: { id: 999, name: "Categoria Antiga", color: "rose", monthlyLimit: 100 },
		})
		await adapter.save<Transaction>({
			table: Tables.TRANSACTIONS,
			data: {
				id: 999,
				description: "Lançamento Pré-existente",
				amount: 77.77,
				type: TransactionType.EXPENSE,
				createDate: baseMonth.date(2),
				dueDate: baseMonth.date(2),
				paymentDate: null,
				currentInstallment: null,
				installments: null,
				installmentCode: null,
				paymentMethod: "PIX",
			},
		})

		const backupPayload = buildDesktopBackupPayload(baseMonth)
		const backupJson = JSON.stringify(backupPayload)
		const pickedUri = "file:///cache/desktop-backup.json"
		await new File(pickedUri).write(backupJson)

		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [{ name: "desktop-backup.json", uri: pickedUri, lastModified: 1700000000000 }],
		})

		const invalidateQueriesSpy = jest.spyOn(queryClient, "invalidateQueries")
		let latestSnapshot: DashboardSnapshot | null = null

		await render(
			<ThemeProvider>
				<CoreServicesProvider services={coreServices}>
					<QueryClientProvider client={queryClient}>
						<PeriodFilterProvider>
							<View className="flex-1">
								<BackupSettingsCard />
								<DashboardPage />
								<DashboardDataProbe
									onSnapshot={(snapshot) => {
										latestSnapshot = snapshot
									}}
								/>
							</View>
						</PeriodFilterProvider>
					</QueryClientProvider>
				</CoreServicesProvider>
			</ThemeProvider>
		)

		// Pre-existing transaction renders initially
		expect(await screen.findByText("Lançamento Pré-existente")).toBeTruthy()

		// Trigger BackupSettingsCard import + confirmation dialog
		await fireEvent.press(screen.getByRole("button", { name: "Importar backup" }))
		expect(await screen.findByText("Importar backup?")).toBeTruthy()

		const importButtons = screen.getAllByRole("button", { name: "Importar backup" })
		await fireEvent.press(importButtons[importButtons.length - 1])

		await waitFor(() => {
			expect(toast.success).toHaveBeenCalledWith("Backup importado com sucesso")
			expect(invalidateQueriesSpy).toHaveBeenCalledTimes(1)
		})

		// Pre-existing data was wiped and replaced by the Desktop backup
		await waitFor(() => {
			expect(screen.queryByText("Lançamento Pré-existente")).toBeNull()
			expect(screen.getByText("Conta atrasada")).toBeTruthy()
		})

		// Entradas: paid R$ 4.500,25 | projected R$ 5.350,75
		expect(screen.getByText(/R\$\s*4\.500,25/)).toBeTruthy()
		expect(screen.getByText(/Previsto:\s*R\$\s*5\.350,75/)).toBeTruthy()

		// Saídas: paid R$ 320,45 | projected R$ 730,60
		expect(screen.getAllByText(/R\$\s*320,45/).length).toBeGreaterThanOrEqual(1)
		expect(screen.getByText(/Previsto:\s*R\$\s*730,60/)).toBeTruthy()

		// Saldo do mês: paid R$ 4.179,80 | projected R$ 4.620,15
		expect(screen.getByText(/R\$\s*4\.179,80/)).toBeTruthy()
		expect(screen.getByText(/Previsto:\s*R\$\s*4\.620,15/)).toBeTruthy()

		// Pending transactions list: overdue + current month unpaid, excluding next month's installment 2/3
		expect(screen.getByText("Conta atrasada")).toBeTruthy()
		expect(screen.getByText("Notebook 1/3")).toBeTruthy()
		expect(screen.getByText("Freelance")).toBeTruthy()
		expect(screen.queryByText("Notebook 2/3")).toBeNull()
		expect(screen.getByText(/A pagar:\s*R\$\s*505,45/)).toBeTruthy()
		expect(screen.getByText(/A receber:\s*R\$\s*850,50/)).toBeTruthy()

		// Category expense rows: Eletrônicos (category limit) & Alimentação (monthly planning exceeded)
		expect(screen.getAllByText("Eletrônicos").length).toBeGreaterThanOrEqual(1)
		expect(screen.getByText(/Limite da categoria:\s*R\$\s*500,00/)).toBeTruthy()
		expect(screen.getByText("82% utilizado")).toBeTruthy()
		expect(screen.getByText(/Pago:\s*R\$\s*0,00/)).toBeTruthy()

		expect(screen.getAllByText("Alimentação").length).toBeGreaterThanOrEqual(1)
		expect(screen.getByText(/Planejado no mês:\s*R\$\s*300,00/)).toBeTruthy()
		expect(screen.getByText(/Excedeu\s*R\$\s*20,45/)).toBeTruthy()
		expect(screen.getByText(/Pago:\s*R\$\s*320,45/)).toBeTruthy()

		// Exact cent-for-cent numerical parity on useDashboardData()
		expect(latestSnapshot).not.toBeNull()
		const snapshot = latestSnapshot!
		expect(snapshot.openingBalance).toBeCloseTo(3800.0, 2)
		expect(snapshot.summary.income.paid).toBeCloseTo(4500.25, 2)
		expect(snapshot.summary.income.projected).toBeCloseTo(5350.75, 2)
		expect(snapshot.summary.expense.paid).toBeCloseTo(320.45, 2)
		expect(snapshot.summary.expense.projected).toBeCloseTo(730.6, 2)
		expect(snapshot.summary.balance.paid).toBeCloseTo(4179.8, 2)
		expect(snapshot.summary.balance.projected).toBeCloseTo(4620.15, 2)

		const lastResultPoint = snapshot.resultSeries[snapshot.resultSeries.length - 1]
		expect(lastResultPoint.realized).toBeCloseTo(4179.8, 2)
		expect(lastResultPoint.projected).toBeCloseTo(4620.15, 2)

		const lastBalancePoint = snapshot.balanceSeries[snapshot.balanceSeries.length - 1]
		expect(lastBalancePoint.realized).toBeCloseTo(7979.8, 2)
		expect(lastBalancePoint.projected).toBeCloseTo(8324.85, 2)

		// Verify recurrences and join tables were also persisted in node:sqlite
		const rawDb = adapter.getRawDatabase()
		const recurrenceRows = rawDb.prepare("SELECT id, description, amount FROM recurrences").all() as {
			id: number
			description: string
			amount: number
		}[]
		expect(recurrenceRows).toEqual([{ id: 1, description: "Internet Fibra", amount: 119.9 }])

		const recCategoryRows = rawDb.prepare("SELECT recurrence_id, category_id FROM recurrence_categories").all() as {
			recurrence_id: number
			category_id: number
		}[]
		expect(recCategoryRows).toEqual([{ recurrence_id: 1, category_id: 2 }])
	})

	it("keeps existing node:sqlite data intact when document picker is canceled or invalid JSON backup is imported", async () => {
		const baseMonth = dayjs().startOf("month")
		const coreServices = createCoreServices({
			databaseAdapter: adapter,
			logger: createSilentLogger(),
			now: () => baseMonth.date(15),
		})

		await adapter.save<Category>({
			table: Tables.CATEGORIES,
			data: { id: 50, name: "Categoria Preservada", color: "emerald", monthlyLimit: 600 },
		})

		await render(
			<ThemeProvider>
				<CoreServicesProvider services={coreServices}>
					<QueryClientProvider client={queryClient}>
						<BackupSettingsCard />
					</QueryClientProvider>
				</CoreServicesProvider>
			</ThemeProvider>
		)

		// 1. Canceled document picker
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: true,
			assets: null,
		})
		await fireEvent.press(screen.getByRole("button", { name: "Importar backup" }))
		expect(screen.queryByText("Importar backup?")).toBeNull()

		// 2. Invalid JSON backup picked & confirmed -> fails cleanly and preserves DB
		const invalidUri = "file:///cache/invalid-backup.json"
		await new File(invalidUri).write("{not valid json")
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [{ name: "invalid-backup.json", uri: invalidUri, lastModified: 1700000000000 }],
		})

		await fireEvent.press(screen.getByRole("button", { name: "Importar backup" }))
		expect(await screen.findByText("Importar backup?")).toBeTruthy()
		const importButtons = screen.getAllByRole("button", { name: "Importar backup" })
		await fireEvent.press(importButtons[importButtons.length - 1])

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalled()
		})

		const rows = adapter.getRawDatabase().prepare("SELECT id, name FROM categories").all() as {
			id: number
			name: string
		}[]
		expect(rows).toEqual([{ id: 50, name: "Categoria Preservada" }])
	})
})
