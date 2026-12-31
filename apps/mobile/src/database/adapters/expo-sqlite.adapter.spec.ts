import {
	BackupService,
	Category,
	DatabaseExecutor,
	DatabaseUnitOfWork,
	LessThan,
	Lock,
	LockRepository,
	LockService,
	Logger,
	SqlMigrationRunner,
	Tables,
	Transaction,
	TransactionType,
	sqlMigrations,
	type BackupTransactionalScope,
} from "@cash-fluence/core"
import dayjs from "dayjs"
import type { SQLiteBindParams, SQLiteDatabase } from "expo-sqlite"
import { DatabaseSync, type SQLInputValue } from "node:sqlite"
import { ExpoSqliteAdapter } from "./expo-sqlite.adapter"

const mockOpenDatabaseAsync = jest.fn()

jest.mock("expo-sqlite", () => ({
	openDatabaseAsync: (...args: unknown[]) => mockOpenDatabaseAsync(...args),
}))

type MockSqliteHandle = {
	execAsync: jest.Mock
	getFirstAsync: jest.Mock
	getAllAsync: jest.Mock
	runAsync: jest.Mock
	closeAsync: jest.Mock
	withExclusiveTransactionAsync: jest.Mock
}

const createMockHandle = (): MockSqliteHandle => ({
	execAsync: jest.fn(async () => undefined),
	getFirstAsync: jest.fn(async () => null),
	getAllAsync: jest.fn(async () => []),
	runAsync: jest.fn(async () => ({ changes: 0, lastInsertRowId: 0 })),
	closeAsync: jest.fn(async () => undefined),
	withExclusiveTransactionAsync: jest.fn(),
})

const createLogger = (): Logger => ({
	info: jest.fn(),
	error: jest.fn(),
})

describe("ExpoSqliteAdapter", () => {
	beforeEach(() => {
		mockOpenDatabaseAsync.mockReset()
	})

	it("opens database with default openDatabaseAsync, sets WAL and foreign_keys, and runs migrations", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: 0 })
		mockOpenDatabaseAsync.mockResolvedValueOnce(db)
		const logger = createLogger()
		const adapter = new ExpoSqliteAdapter(logger)

		await adapter.init()

		expect(mockOpenDatabaseAsync).toHaveBeenCalledWith("cash_fluence.db")
		expect(db.execAsync).toHaveBeenCalledWith(
			"PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;"
		)
		expect(db.getFirstAsync).toHaveBeenCalledWith("PRAGMA user_version;")
		expect(db.execAsync).toHaveBeenCalledWith("PRAGMA foreign_keys = OFF;")
		expect(db.execAsync).toHaveBeenCalledWith("BEGIN IMMEDIATE;")
		expect(db.execAsync).toHaveBeenCalledWith(sqlMigrations[0].sql)
		expect(db.execAsync).toHaveBeenCalledWith(
			`PRAGMA user_version = ${sqlMigrations[sqlMigrations.length - 1].version};`
		)
		expect(db.execAsync).toHaveBeenCalledWith("COMMIT;")
		expect(db.getAllAsync).toHaveBeenCalledWith("PRAGMA foreign_key_check;")
		expect(db.execAsync).toHaveBeenLastCalledWith("PRAGMA foreign_keys = ON;")
	})

	it("guarantees PRAGMA foreign_keys = ON even when 0 migrations are pending", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })
		const openDatabase = jest.fn(async () => db as unknown as SQLiteDatabase)
		const adapter = new ExpoSqliteAdapter(createLogger(), openDatabase, new SqlMigrationRunner())

		await adapter.init()

		expect(db.execAsync).toHaveBeenCalledWith(
			"PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;"
		)
		expect(db.execAsync).toHaveBeenLastCalledWith("PRAGMA foreign_keys = ON;")
		expect(db.execAsync).not.toHaveBeenCalledWith("BEGIN IMMEDIATE;")
	})

	it("deduplicates concurrent and repeated init() calls", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValue({ user_version: sqlMigrations.length })
		const openDatabase = jest.fn(async () => db as unknown as SQLiteDatabase)
		const adapter = new ExpoSqliteAdapter(createLogger(), openDatabase, new SqlMigrationRunner())

		await Promise.all([adapter.init(), adapter.init()])
		await adapter.init()

		expect(openDatabase).toHaveBeenCalledTimes(1)
	})

	it("resets initPromise on failure and allows retrying initialization", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValue({ user_version: sqlMigrations.length })
		const openDatabase = jest
			.fn()
			.mockRejectedValueOnce(new Error("failed to open db"))
			.mockResolvedValueOnce(db as unknown as SQLiteDatabase)
		const adapter = new ExpoSqliteAdapter(createLogger(), openDatabase, new SqlMigrationRunner())

		await expect(adapter.init()).rejects.toThrow("failed to open db")
		await expect(adapter.init()).resolves.toBeUndefined()
		expect(openDatabase).toHaveBeenCalledTimes(2)
	})

	it("waits for an in-flight initPromise during close() and closes the database", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValue({ user_version: sqlMigrations.length })
		let resolveOpen: (value: SQLiteDatabase) => void = () => undefined
		const openDatabase = jest.fn(
			() =>
				new Promise<SQLiteDatabase>((resolve) => {
					resolveOpen = resolve
				})
		)
		const adapter = new ExpoSqliteAdapter(createLogger(), openDatabase, new SqlMigrationRunner())

		const initPromise = adapter.init()
		const closePromise = adapter.close()
		resolveOpen(db as unknown as SQLiteDatabase)

		await Promise.all([initPromise, closePromise])

		expect(db.closeAsync).toHaveBeenCalledTimes(1)
		await expect(adapter.find({ table: Tables.CATEGORIES, where: {} })).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
	})

	it("throws when executor or transaction methods are called before init()", async () => {
		const adapter = new ExpoSqliteAdapter(createLogger())

		await expect(adapter.find({ table: Tables.CATEGORIES, where: {} })).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
		await expect(adapter.findOne({ table: Tables.CATEGORIES, where: {} })).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
		await expect(
			adapter.sum<Transaction>({ table: Tables.TRANSACTIONS, column: "amount", where: {} })
		).rejects.toThrow("Database not initialized. Call init() first.")
		await expect(adapter.save<Category>({ table: Tables.CATEGORIES, data: { name: "Teste" } })).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
		await expect(
			adapter.update<Category>({ table: Tables.CATEGORIES, data: { name: "Teste" }, where: { id: 1 } })
		).rejects.toThrow("Database not initialized. Call init() first.")
		await expect(adapter.delete<Category>({ table: Tables.CATEGORIES, where: { id: 1 } })).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
		await expect(
			adapter.upsert<Lock>({ table: Tables.LOCKS, conflictTarget: ["key"], data: { key: "k" } })
		).rejects.toThrow("Database not initialized. Call init() first.")
		await expect(adapter.runInTransaction(async () => "ok")).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
	})

	it("maps find, findOne, and sum results through DataMapper using named parameters", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })
		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		db.getAllAsync.mockResolvedValueOnce([{ id: 1, monthly_limit: 500, create_date: "2026-01-31T23:59:59.000Z" }])
		const rows = await adapter.find<{ id: number; monthlyLimit: number; createDate: { toISOString(): string } }>({
			table: Tables.CATEGORIES,
			where: { monthlyLimit: 500 },
		})

		expect(db.getAllAsync).toHaveBeenCalledWith("SELECT * FROM categories WHERE monthly_limit = $1;", { $1: 500 })
		expect(rows[0].monthlyLimit).toBe(500)
		expect(rows[0].createDate.toISOString()).toBe("2026-01-31T23:59:59.000Z")

		db.getFirstAsync.mockResolvedValueOnce({ id: 2, monthly_limit: 300 })
		const single = await adapter.findOne<{ id: number; monthlyLimit: number }>({
			table: Tables.CATEGORIES,
			where: { id: 2 },
		})
		expect(db.getFirstAsync).toHaveBeenCalledWith("SELECT * FROM categories WHERE id = $1 LIMIT $2;", {
			$1: 2,
			$2: 1,
		})
		expect(single).toEqual({ id: 2, monthlyLimit: 300 })

		db.getFirstAsync.mockResolvedValueOnce(null)
		await expect(adapter.findOne({ table: Tables.CATEGORIES, where: { id: 99 } })).resolves.toBeNull()

		db.getFirstAsync.mockResolvedValueOnce({ total: 1234.56 })
		const total = await adapter.sum<Transaction>({
			table: Tables.TRANSACTIONS,
			column: "amount",
			where: { type: 1 },
		})
		expect(db.getFirstAsync).toHaveBeenCalledWith(
			"SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE type = $1;",
			{ $1: 1 }
		)
		expect(total).toBe(1234.56)
	})

	it("executes INSERT ... RETURNING * via getAllAsync and extracts lastInsertId and rowsAffected", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })
		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		db.getAllAsync.mockResolvedValueOnce([{ id: 42, name: "Mercado", color: "amber", monthly_limit: 400 }])
		const result = await adapter.save<Category>({
			table: Tables.CATEGORIES,
			data: { name: "Mercado", color: "amber", monthlyLimit: 400 },
		})

		expect(db.getAllAsync).toHaveBeenCalledWith(
			"INSERT INTO categories (name, color, monthly_limit) VALUES ($1, $2, $3) RETURNING *;",
			{ $1: "Mercado", $2: "amber", $3: 400 }
		)
		expect(db.runAsync).not.toHaveBeenCalled()
		expect(result).toEqual({ rowsAffected: 1, lastInsertId: 42 })
	})

	it("executes multi-row UPDATE ... RETURNING * via getAllAsync and returns accurate rowsAffected", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })
		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		db.getAllAsync.mockResolvedValueOnce([
			{ id: 10, description: "Pago" },
			{ id: 11, description: "Pago" },
		])
		const result = await adapter.update<Transaction>({
			table: Tables.TRANSACTIONS,
			data: { description: "Pago" },
			where: { installmentCode: "inst-1" },
		})

		expect(db.getAllAsync).toHaveBeenCalledWith(
			"UPDATE transactions SET description = $1 WHERE installment_code = $2 RETURNING *;",
			{ $1: "Pago", $2: "inst-1" }
		)
		expect(result).toEqual({ rowsAffected: 2, lastInsertId: 10 })
	})

	it("executes UPSERT ... WHERE ... RETURNING * via getAllAsync and returns rowsAffected === 0 when WHERE skips update", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })
		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		db.getAllAsync.mockResolvedValueOnce([])
		const expiresAt = dayjs("2026-03-01T23:59:59.000Z")
		const skippedResult = await adapter.upsert<Lock>({
			table: Tables.LOCKS,
			conflictTarget: ["key"],
			data: { key: "recurrence_processor", expiresAt },
			where: { expiresAt: LessThan(expiresAt) },
		})

		expect(db.getAllAsync).toHaveBeenCalledWith(
			"INSERT INTO locks (key, expires_at) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET key = excluded.key, expires_at = excluded.expires_at WHERE expires_at < $3 RETURNING *;",
			{
				$1: "recurrence_processor",
				$2: "2026-03-01T23:59:59.000Z",
				$3: "2026-03-01T23:59:59.000Z",
			}
		)
		expect(skippedResult).toEqual({ rowsAffected: 0, lastInsertId: undefined })
	})

	it("executes delete via runAsync", async () => {
		const db = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })
		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		await adapter.delete<Lock>({
			table: Tables.LOCKS,
			where: { key: "recurrence_processor" },
		})

		expect(db.runAsync).toHaveBeenCalledWith("DELETE FROM locks WHERE key = $1;", {
			$1: "recurrence_processor",
		})
	})

	it("routes all queries inside runInTransaction exclusively through the transaction handle", async () => {
		const db = createMockHandle()
		const txn = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })
		db.withExclusiveTransactionAsync.mockImplementationOnce(
			async (task: (t: MockSqliteHandle) => Promise<void>) => {
				await task(txn)
			}
		)
		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		txn.getAllAsync
			.mockResolvedValueOnce([{ id: 7, name: "Mercado" }])
			.mockResolvedValueOnce([{ id: 7, name: "Mercado", color: "amber" }])
		txn.getFirstAsync.mockResolvedValueOnce({ id: 7, name: "Mercado" })

		const output = await adapter.runInTransaction(async (tx) => {
			const saved = await tx.save<Category>({
				table: Tables.CATEGORIES,
				data: { name: "Mercado", color: "amber" },
			})
			const found = await tx.find<{ id: number; name: string }>({
				table: Tables.CATEGORIES,
				where: { id: 7 },
			})
			const first = await tx.findOne<{ id: number; name: string }>({
				table: Tables.CATEGORIES,
				where: { id: 7 },
			})
			await tx.delete<Category>({
				table: Tables.CATEGORIES,
				where: { id: 7 },
			})
			return { saved, found, first }
		})

		expect(output.saved).toEqual({ rowsAffected: 1, lastInsertId: 7 })
		expect(output.found).toEqual([{ id: 7, name: "Mercado", color: "amber" }])
		expect(output.first).toEqual({ id: 7, name: "Mercado" })

		expect(txn.getAllAsync).toHaveBeenCalledTimes(2)
		expect(txn.getFirstAsync).toHaveBeenCalledTimes(1)
		expect(txn.runAsync).toHaveBeenCalledTimes(1)

		expect(db.getAllAsync).not.toHaveBeenCalled()
		expect(db.runAsync).not.toHaveBeenCalled()
	})

	it("closes the opened database if migrationRunner fails during init() and allows retry", async () => {
		const failingDb = createMockHandle()
		const healthyDb = createMockHandle()
		healthyDb.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })

		const openDatabase = jest
			.fn()
			.mockResolvedValueOnce(failingDb as unknown as SQLiteDatabase)
			.mockResolvedValueOnce(healthyDb as unknown as SQLiteDatabase)

		const migrationRunner = {
			run: jest.fn().mockRejectedValueOnce(new Error("migration failed")).mockResolvedValueOnce(0),
		} as unknown as SqlMigrationRunner

		const adapter = new ExpoSqliteAdapter(createLogger(), openDatabase, migrationRunner)

		await expect(adapter.init()).rejects.toThrow("migration failed")
		expect(failingDb.closeAsync).toHaveBeenCalledTimes(1)

		await expect(adapter.init()).resolves.toBeUndefined()
		expect(openDatabase).toHaveBeenCalledTimes(2)
	})

	it("serializes concurrent runInTransaction calls", async () => {
		const db = createMockHandle()
		const txn1 = createMockHandle()
		const txn2 = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })

		const events: string[] = []
		let txSeq = 0
		db.withExclusiveTransactionAsync.mockImplementation(async (task: (t: MockSqliteHandle) => Promise<void>) => {
			txSeq += 1
			const id = txSeq
			events.push(`begin:${id}`)
			await task(id === 1 ? txn1 : txn2)
			events.push(`commit:${id}`)
		})

		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		let releaseFirst: () => void = () => undefined
		const first = adapter.runInTransaction(
			() =>
				new Promise<string>((resolve) => {
					events.push("work:1")
					releaseFirst = () => resolve("first")
				})
		)

		const second = adapter.runInTransaction(async () => {
			events.push("work:2")
			return "second"
		})

		await Promise.resolve()
		await Promise.resolve()
		expect(events).toEqual(["begin:1", "work:1"])

		releaseFirst()
		await expect(Promise.all([first, second])).resolves.toEqual(["first", "second"])
		expect(events).toEqual(["begin:1", "work:1", "commit:1", "begin:2", "work:2", "commit:2"])
	})

	it("waits for an active transaction to finish before closing the connection", async () => {
		const db = createMockHandle()
		const txn = createMockHandle()
		db.getFirstAsync.mockResolvedValueOnce({ user_version: sqlMigrations.length })

		db.withExclusiveTransactionAsync.mockImplementationOnce(
			async (task: (t: MockSqliteHandle) => Promise<void>) => {
				await task(txn)
			}
		)

		const adapter = new ExpoSqliteAdapter(createLogger(), async () => db as unknown as SQLiteDatabase)
		await adapter.init()

		let releaseTx: () => void = () => undefined
		const txPromise = adapter.runInTransaction(
			() =>
				new Promise<void>((resolve) => {
					releaseTx = resolve
				})
		)

		await Promise.resolve()
		await Promise.resolve()

		let closed = false
		const closePromise = adapter.close().then(() => {
			closed = true
		})

		await Promise.resolve()
		expect(closed).toBe(false)
		expect(db.closeAsync).not.toHaveBeenCalled()

		releaseTx()
		await Promise.all([txPromise, closePromise])

		expect(closed).toBe(true)
		expect(db.closeAsync).toHaveBeenCalledTimes(1)
	})

	describe("real node:sqlite integration", () => {
		const toNodeParams = (params?: SQLiteBindParams): Record<string, SQLInputValue> => {
			if (!params || Array.isArray(params)) return {}
			const normalized: Record<string, SQLInputValue> = {}
			for (const [key, value] of Object.entries(params)) {
				normalized[key] = (typeof value === "boolean" ? Number(value) : value) as SQLInputValue
			}
			return normalized
		}

		const createNodeSqliteDatabase = (db: DatabaseSync): SQLiteDatabase => {
			const handle = {
				execAsync: async (sql: string): Promise<void> => {
					db.exec(sql)
				},
				getFirstAsync: async <T>(sql: string, params?: SQLiteBindParams): Promise<T | null> => {
					const row = db.prepare(sql).get(toNodeParams(params)) as T | undefined
					return row ?? null
				},
				getAllAsync: async <T>(sql: string, params?: SQLiteBindParams): Promise<T[]> => {
					return db.prepare(sql).all(toNodeParams(params)) as T[]
				},
				runAsync: async (sql: string, params?: SQLiteBindParams) => {
					const res = db.prepare(sql).run(toNodeParams(params))
					return {
						changes: Number(res.changes),
						lastInsertRowId: Number(res.lastInsertRowid),
					}
				},
				closeAsync: async (): Promise<void> => {
					db.close()
				},
				withExclusiveTransactionAsync: async (task: (txn: SQLiteDatabase) => Promise<void>): Promise<void> => {
					db.exec("BEGIN IMMEDIATE;")
					try {
						await task(handle as unknown as SQLiteDatabase)
						db.exec("COMMIT;")
					} catch (error) {
						db.exec("ROLLBACK;")
						throw error
					}
				},
			}
			return handle as unknown as SQLiteDatabase
		}

		it("executes QueryBuilder RETURNING *, LockService upsert semantics, and BackupService round-trip against real node:sqlite", async () => {
			const rawDb = new DatabaseSync(":memory:")
			const adapter = new ExpoSqliteAdapter(
				createLogger(),
				async () => createNodeSqliteDatabase(rawDb),
				new SqlMigrationRunner()
			)

			try {
				await adapter.init()

				const created1 = await adapter.save<Category>({
					table: Tables.CATEGORIES,
					data: { name: "Alimentação", color: "emerald", monthlyLimit: 1000 },
				})
				const created2 = await adapter.save<Category>({
					table: Tables.CATEGORIES,
					data: { name: "Lazer", color: "emerald", monthlyLimit: 300 },
				})
				expect(created1).toEqual({ rowsAffected: 1, lastInsertId: 1 })
				expect(created2).toEqual({ rowsAffected: 1, lastInsertId: 2 })

				const multiUpdate = await adapter.update<Category>({
					table: Tables.CATEGORIES,
					data: { monthlyLimit: 900 },
					where: { color: "emerald" },
				})
				expect(multiUpdate).toEqual({ rowsAffected: 2, lastInsertId: 1 })

				const zeroUpdate = await adapter.update<Category>({
					table: Tables.CATEGORIES,
					data: { monthlyLimit: 500 },
					where: { color: "amber" },
				})
				expect(zeroUpdate).toEqual({ rowsAffected: 0, lastInsertId: undefined })

				let currentNow = dayjs("2026-04-15T10:00:00.000Z")
				const lockService = new LockService(
					new LockRepository(adapter, Tables.LOCKS),
					createLogger(),
					() => currentNow
				)

				expect(await lockService.acquireLock("recurrence_processor")).toBe(true)
				expect(await lockService.acquireLock("recurrence_processor")).toBe(false)

				currentNow = dayjs("2026-04-16T08:00:00.000Z")
				expect(await lockService.acquireLock("recurrence_processor")).toBe(true)

				const backupService = new BackupService(
					adapter,
					new DatabaseUnitOfWork<BackupTransactionalScope>(
						adapter,
						(tx: DatabaseExecutor): BackupTransactionalScope => ({ tx })
					),
					() => new Date("2026-04-15T12:00:00.000Z")
				)

				await adapter.save<Transaction>({
					table: Tables.TRANSACTIONS,
					data: {
						id: 10,
						description: "Compra",
						amount: 250.5,
						type: TransactionType.EXPENSE,
						createDate: dayjs("2026-04-10T00:00:00.000Z"),
						dueDate: dayjs("2026-04-12T00:00:00.000Z"),
						paymentDate: null,
						currentInstallment: null,
						installments: null,
						installmentCode: null,
						paymentMethod: "pix",
					},
				})
				await adapter.save({
					table: Tables.TRANSACTION_CATEGORIES,
					data: { transactionId: 10, categoryId: 1 },
				})

				const exported = await backupService.exportJson()

				await adapter.save<Category>({
					table: Tables.CATEGORIES,
					data: { id: 99, name: "Temporária", color: "rose" },
				})

				const summary = await backupService.importJson(exported)
				expect(summary.categories).toBe(2)
				expect(summary.transactions).toBe(1)
				expect(summary.transactionCategories).toBe(1)

				expect(await backupService.exportJson()).toBe(exported)
			} finally {
				await adapter.close()
			}
		})
	})
})
