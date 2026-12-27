import { Logger, Tables } from "@cash-fluence/core"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SqliteAdapter } from "./sqlite.adapter"

const mocks = vi.hoisted(() => ({
	invoke: vi.fn(),
	load: vi.fn(),
}))

vi.mock("@tauri-apps/api/core", () => ({
	invoke: mocks.invoke,
}))

vi.mock("@tauri-apps/plugin-sql", () => ({
	default: {
		load: mocks.load,
	},
}))

const info = {
	path: "/home/user/custom/cash_fluence.db",
	url: "sqlite:/home/user/custom/cash_fluence.db",
	isCustom: true,
}

const createDatabase = () => ({
	path: info.url,
	select: vi.fn(),
	execute: vi.fn(async () => ({ rowsAffected: 0, lastInsertId: 0 })),
	close: vi.fn(async () => true),
})

const createLogger = (): Logger => ({
	info: vi.fn(),
	error: vi.fn(),
})

describe("SqliteAdapter", () => {
	beforeEach(() => {
		mocks.load.mockReset()
		mocks.invoke.mockReset().mockImplementation(async (command: string) => {
			if (command === "get_database_info") return info
			if (command === "ensure_database_directory") return undefined
			if (command === "begin_sql_transaction") return "tx-1"
			if (command === "tx_select") return []
			if (command === "tx_execute") return { rowsAffected: 1, lastInsertId: 1 }
			if (command === "commit_sql_transaction") return undefined
			if (command === "rollback_sql_transaction") return undefined
			return undefined
		})
	})

	it("loads the database URL, validates the directory, and enables foreign keys", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValueOnce(database)
		const logger = createLogger()
		const adapter = new SqliteAdapter(logger)

		await adapter.init()

		expect(mocks.invoke).toHaveBeenCalledWith("get_database_info")
		expect(mocks.invoke).toHaveBeenCalledWith("ensure_database_directory")
		expect(mocks.load).toHaveBeenCalledWith(info.url)
		expect(database.execute).toHaveBeenCalledWith("PRAGMA foreign_keys = ON;")
	})

	it("reuses the same initialization when called concurrently or repeatedly", async () => {
		mocks.load.mockResolvedValue(createDatabase())
		const adapter = new SqliteAdapter(createLogger())

		await Promise.all([adapter.init(), adapter.init()])
		await adapter.init()

		expect(mocks.load).toHaveBeenCalledTimes(1)
	})

	it("allows retrying initialization after a failure", async () => {
		mocks.load.mockRejectedValueOnce(new Error("directory missing")).mockResolvedValueOnce(createDatabase())
		const adapter = new SqliteAdapter(createLogger())

		await expect(adapter.init()).rejects.toThrow("directory missing")
		await expect(adapter.init()).resolves.toBeUndefined()
		expect(mocks.load).toHaveBeenCalledTimes(2)
	})

	it("closes the active connection and reloads on the next initialization", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter(createLogger())

		await adapter.init()
		await adapter.close()
		await adapter.init()

		expect(database.close).toHaveBeenCalledWith(info.url)
		expect(mocks.load).toHaveBeenCalledTimes(2)
	})

	it("waits for an in-flight initialization and closes the loaded connection", async () => {
		const database = createDatabase()
		let resolveLoad: (value: ReturnType<typeof createDatabase>) => void = () => undefined
		mocks.load.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveLoad = resolve
			})
		)
		const adapter = new SqliteAdapter(createLogger())

		const initPromise = adapter.init()
		await vi.waitFor(() => expect(mocks.load).toHaveBeenCalledTimes(1))
		const closePromise = adapter.close()
		resolveLoad(database)

		await Promise.all([initPromise, closePromise])

		expect(database.close).toHaveBeenCalledWith(info.url)
	})

	it("waits for an active transaction to finish before closing the connection", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter(createLogger())
		await adapter.init()

		let releaseTx: () => void = () => undefined
		const txPromise = adapter.runInTransaction(
			() =>
				new Promise<void>((resolve) => {
					releaseTx = resolve
				})
		)

		await vi.waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("begin_sql_transaction"))

		let closed = false
		const closePromise = adapter.close().then(() => {
			closed = true
		})

		await Promise.resolve()
		expect(closed).toBe(false)
		expect(database.close).not.toHaveBeenCalled()

		releaseTx()
		await Promise.all([txPromise, closePromise])

		expect(closed).toBe(true)
		expect(database.close).toHaveBeenCalledWith(info.url)
	})

	it("throws when querying before initialization", async () => {
		const adapter = new SqliteAdapter(createLogger())

		await expect(adapter.find({ table: Tables.CATEGORIES, where: {} })).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
	})

	it("maps columns and dates returned by the database to entities", async () => {
		const database = createDatabase()
		database.select.mockResolvedValueOnce([{ id: 1, monthly_limit: 500, create_date: "2026-01-31T23:59:59.000Z" }])
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter(createLogger())
		await adapter.init()

		const rows = await adapter.find<{ id: number; monthlyLimit: number; createDate: { toISOString(): string } }>({
			table: Tables.CATEGORIES,
			where: { monthlyLimit: 500 },
		})

		expect(database.select).toHaveBeenCalledWith("SELECT * FROM categories WHERE monthly_limit = $1;", [500])
		expect(rows[0].monthlyLimit).toBe(500)
		expect(rows[0].createDate.toISOString()).toBe("2026-01-31T23:59:59.000Z")
	})

	it("passes normalized values and conflict targets to upsert queries and returns MutationResult", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter(createLogger())
		await adapter.init()
		database.execute.mockResolvedValueOnce({ rowsAffected: 1, lastInsertId: 1 })

		const result = await adapter.upsert({
			table: Tables.LOCKS,
			conflictTarget: ["key"],
			data: { key: "recurrence_processor", expiresAt: new Date("2026-03-01T23:59:59.000Z") },
		})

		expect(database.execute).toHaveBeenCalledWith(
			"INSERT INTO locks (key, expires_at) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET key = excluded.key, expires_at = excluded.expires_at RETURNING *;",
			["recurrence_processor", "2026-03-01T23:59:59.000Z"]
		)
		expect(result).toEqual({ rowsAffected: 1, lastInsertId: 1 })
	})

	it("runs a callback inside a Rust-backed transaction and commits on success", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		mocks.invoke.mockImplementation(async (command: string) => {
			if (command === "get_database_info") return info
			if (command === "ensure_database_directory") return undefined
			if (command === "begin_sql_transaction") return "tx-abc"
			if (command === "tx_select") {
				return [{ id: 7, name: "Mercado", color: "amber", monthly_limit: 400 }]
			}
			if (command === "tx_execute") {
				return { rowsAffected: 1, lastInsertId: 7 }
			}
			return undefined
		})

		const adapter = new SqliteAdapter(createLogger())
		await adapter.init()

		const result = await adapter.runInTransaction(async (tx) => {
			const insertResult = await tx.save({
				table: Tables.CATEGORIES,
				data: { name: "Mercado", color: "amber", monthlyLimit: 400 },
			})
			expect(insertResult).toEqual({ rowsAffected: 1, lastInsertId: 7 })

			const found = await tx.find<{ id: number; name: string; monthlyLimit: number }>({
				table: Tables.CATEGORIES,
				where: { id: 7 },
			})
			expect(found).toEqual([{ id: 7, name: "Mercado", color: "amber", monthlyLimit: 400 }])

			return "done"
		})

		expect(result).toBe("done")
		expect(mocks.invoke).toHaveBeenCalledWith("begin_sql_transaction")
		expect(mocks.invoke).toHaveBeenCalledWith("tx_execute", {
			txId: "tx-abc",
			query: "INSERT INTO categories (name, color, monthly_limit) VALUES ($1, $2, $3) RETURNING *;",
			values: ["Mercado", "amber", 400],
		})
		expect(mocks.invoke).toHaveBeenCalledWith("tx_select", {
			txId: "tx-abc",
			query: "SELECT * FROM categories WHERE id = $1;",
			values: [7],
		})
		expect(mocks.invoke).toHaveBeenCalledWith("commit_sql_transaction", { txId: "tx-abc" })
		expect(mocks.invoke).not.toHaveBeenCalledWith("rollback_sql_transaction", expect.anything())
	})

	it("serializes concurrent runInTransaction calls", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		let txSeq = 0
		const events: string[] = []

		mocks.invoke.mockImplementation(async (command: string, args?: { txId?: string }) => {
			if (command === "get_database_info") return info
			if (command === "ensure_database_directory") return undefined
			if (command === "begin_sql_transaction") {
				txSeq += 1
				const id = `tx-${txSeq}`
				events.push(`begin:${id}`)
				return id
			}
			if (command === "commit_sql_transaction") {
				events.push(`commit:${args?.txId}`)
				return undefined
			}
			return undefined
		})

		const adapter = new SqliteAdapter(createLogger())
		await adapter.init()

		let releaseFirst: () => void = () => undefined
		const first = adapter.runInTransaction(
			() =>
				new Promise<string>((resolve) => {
					events.push("work:tx-1")
					releaseFirst = () => resolve("first")
				})
		)

		const second = adapter.runInTransaction(async () => {
			events.push("work:tx-2")
			return "second"
		})

		await vi.waitFor(() => expect(events).toEqual(["begin:tx-1", "work:tx-1"]))
		releaseFirst()

		await expect(Promise.all([first, second])).resolves.toEqual(["first", "second"])
		expect(events).toEqual(["begin:tx-1", "work:tx-1", "commit:tx-1", "begin:tx-2", "work:tx-2", "commit:tx-2"])
	})

	it("rolls back and rethrows when the transaction callback fails", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		const logger = createLogger()
		const adapter = new SqliteAdapter(logger)
		await adapter.init()
		const error = new Error("callback failed")

		await expect(
			adapter.runInTransaction(async () => {
				throw error
			})
		).rejects.toBe(error)

		expect(mocks.invoke).toHaveBeenCalledWith("begin_sql_transaction")
		expect(mocks.invoke).toHaveBeenCalledWith("rollback_sql_transaction", { txId: "tx-1" })
		expect(mocks.invoke).not.toHaveBeenCalledWith("commit_sql_transaction", expect.anything())
	})

	it("logs rollback failure and still rethrows the original transaction error", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		const logger = createLogger()
		const originalError = new Error("callback failed")
		const rollbackError = new Error("rollback failed")

		mocks.invoke.mockImplementation(async (command: string) => {
			if (command === "get_database_info") return info
			if (command === "ensure_database_directory") return undefined
			if (command === "begin_sql_transaction") return "tx-err"
			if (command === "rollback_sql_transaction") throw rollbackError
			return undefined
		})

		const adapter = new SqliteAdapter(logger)
		await adapter.init()

		await expect(
			adapter.runInTransaction(async () => {
				throw originalError
			})
		).rejects.toBe(originalError)

		expect(logger.error).toHaveBeenCalledWith("SqliteAdapter: Error rolling back transaction", rollbackError)
	})
})
