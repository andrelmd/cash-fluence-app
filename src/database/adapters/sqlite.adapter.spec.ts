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

	it("throws when querying before initialization", async () => {
		const adapter = new SqliteAdapter()

		await expect(adapter.find({ table: "categories", where: {} } as never)).rejects.toThrow(
			"Database not initialized. Call init() first."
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
