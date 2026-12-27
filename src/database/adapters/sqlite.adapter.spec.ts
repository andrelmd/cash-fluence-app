import { beforeEach, describe, expect, it, vi } from "vitest"
import { Tables } from "../constants/tables.constants"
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
	execute: vi.fn(),
	close: vi.fn(async () => true),
})

describe("SqliteAdapter", () => {
	beforeEach(() => {
		mocks.load.mockReset()
		mocks.invoke.mockReset().mockImplementation(async (command: string) => {
			if (command === "get_database_info") return info
			if (command === "ensure_database_directory") return undefined
			return undefined
		})
	})

	it("loads the database URL and validates the directory returned by the backend", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValueOnce(database)
		const adapter = new SqliteAdapter()

		await adapter.init()

		expect(mocks.invoke).toHaveBeenCalledWith("get_database_info")
		expect(mocks.invoke).toHaveBeenCalledWith("ensure_database_directory")
		expect(mocks.load).toHaveBeenCalledWith(info.url)
	})

	it("reuses the same initialization when called twice while ready", async () => {
		mocks.load.mockResolvedValue(createDatabase())
		const adapter = new SqliteAdapter()

		await Promise.all([adapter.init(), adapter.init()])
		await adapter.init()

		expect(mocks.load).toHaveBeenCalledTimes(1)
	})

	it("allows retrying initialization after a failure", async () => {
		mocks.load.mockRejectedValueOnce(new Error("directory missing")).mockResolvedValueOnce(createDatabase())
		const adapter = new SqliteAdapter()

		await expect(adapter.init()).rejects.toThrow("directory missing")
		await expect(adapter.init()).resolves.toBeUndefined()
		expect(mocks.load).toHaveBeenCalledTimes(2)
	})

	it("closes the active connection and reloads on the next initialization", async () => {
		const database = createDatabase()
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter()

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
		const adapter = new SqliteAdapter()

		const initPromise = adapter.init()
		await vi.waitFor(() => expect(mocks.load).toHaveBeenCalledTimes(1))
		const closePromise = adapter.close()
		resolveLoad(database)

		await Promise.all([initPromise, closePromise])

		expect(database.close).toHaveBeenCalledWith(info.url)
	})

	it("throws when querying before initialization", async () => {
		const adapter = new SqliteAdapter()

		await expect(adapter.find({ table: Tables.CATEGORIES, where: {} })).rejects.toThrow(
			"Database not initialized. Call init() first."
		)
	})

	it("maps columns and dates returned by the database to entities", async () => {
		const database = createDatabase()
		database.select.mockResolvedValueOnce([{ id: 1, monthly_limit: 500, create_date: "2026-01-31T23:59:59.000Z" }])
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter()
		await adapter.init()

		const rows = await adapter.find<{ id: number; monthlyLimit: number; createDate: { toISOString(): string } }>({
			table: Tables.CATEGORIES,
			where: { monthlyLimit: 500 },
		})

		expect(database.select).toHaveBeenCalledWith("SELECT * FROM categories WHERE monthly_limit = $1;", [500])
		expect(rows[0].monthlyLimit).toBe(500)
		expect(rows[0].createDate.toISOString()).toBe("2026-01-31T23:59:59.000Z")
	})

	it("passes normalized values and conflict targets to upsert queries", async () => {
		const database = createDatabase()
		database.execute.mockResolvedValueOnce({ rowsAffected: 1, lastInsertId: 1 })
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter()
		await adapter.init()

		await adapter.upsert({
			table: Tables.LOCKS,
			conflictTarget: ["key"],
			data: { key: "recurrence_processor", expiresAt: new Date("2026-03-01T23:59:59.000Z") },
		})

		expect(database.execute).toHaveBeenCalledWith(
			"INSERT INTO locks (key, expires_at) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET key = excluded.key, expires_at = excluded.expires_at RETURNING *;",
			["recurrence_processor", "2026-03-01T23:59:59.000Z"]
		)
	})

	it("runs a callback inside a transaction and commits on success", async () => {
		const database = createDatabase()
		database.execute.mockResolvedValue({ rowsAffected: 0, lastInsertId: 0 })
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter()
		await adapter.init()

		const result = await adapter.runInTransaction(async () => "done")

		expect(result).toBe("done")
		expect(database.execute.mock.calls.map(([query]) => query)).toEqual(["BEGIN TRANSACTION", "COMMIT"])
	})

	it("rolls back and rethrows when the transaction callback fails", async () => {
		const database = createDatabase()
		database.execute.mockResolvedValue({ rowsAffected: 0, lastInsertId: 0 })
		mocks.load.mockResolvedValue(database)
		const adapter = new SqliteAdapter()
		await adapter.init()
		const error = new Error("callback failed")

		await expect(
			adapter.runInTransaction(async () => {
				throw error
			})
		).rejects.toBe(error)

		expect(database.execute.mock.calls.map(([query]) => query)).toEqual(["BEGIN TRANSACTION", "ROLLBACK"])
	})
})
