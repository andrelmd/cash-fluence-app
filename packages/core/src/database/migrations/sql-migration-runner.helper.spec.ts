import { DatabaseSync } from "node:sqlite"
import { describe, expect, it } from "vitest"
import { sqlMigrations, type SqlMigration } from "./migrations.generated"
import { SqlMigrationRunner, type SqlMigrationDatabase } from "./sql-migration-runner.helper"

function createNodeSqliteMigrationDatabase(db: DatabaseSync): SqlMigrationDatabase {
	return {
		exec(sql: string): void {
			db.exec(sql)
		},
		getUserVersion(): number {
			const row = db.prepare("PRAGMA user_version").get() as { user_version: number } | undefined
			return row?.user_version ?? 0
		},
		checkForeignKeys(): unknown[] {
			return db.prepare("PRAGMA foreign_key_check").all()
		},
	}
}

function getForeignKeysPragma(db: DatabaseSync): number {
	const row = db.prepare("PRAGMA foreign_keys").get() as { foreign_keys: number } | undefined
	return row?.foreign_keys ?? 0
}

function getUserVersionPragma(db: DatabaseSync): number {
	const row = db.prepare("PRAGMA user_version").get() as { user_version: number } | undefined
	return row?.user_version ?? 0
}

describe("SqlMigrationRunner", () => {
	const runner = new SqlMigrationRunner()

	it("applies all generated migrations (v1..v6) on a fresh database and enables foreign keys", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)

			const appliedCount = await runner.run(migrationDb)

			expect(appliedCount).toBe(sqlMigrations.length)
			expect(getUserVersionPragma(db)).toBe(6)
			expect(getForeignKeysPragma(db)).toBe(1)

			const tables = db
				.prepare(
					"SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
				)
				.all() as Array<{ name: string }>

			expect(tables.map((t) => t.name)).toEqual([
				"categories",
				"locks",
				"plannings",
				"recurrence_categories",
				"recurrences",
				"sync_device_state",
				"sync_peers",
				"sync_tombstones",
				"transaction_categories",
				"transactions",
			])

			// Verify v4 columns (nullable category_id, payment_method, installment_code) work
			db.prepare(
				`INSERT INTO transactions (
					description, amount, type, create_date, due_date, payment_date,
					category_id, current_installment, installments, installment_code, payment_method
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
			).run(
				"Compra parcelada",
				150.5,
				1,
				"2026-01-01T00:00:00.000Z",
				"2026-01-10T00:00:00.000Z",
				null,
				null,
				1,
				3,
				"inst-1",
				"credit_card"
			)

			const inserted = db
				.prepare("SELECT category_id, installment_code, payment_method FROM transactions")
				.get() as {
				category_id: number | null
				installment_code: string | null
				payment_method: string | null
			}

			expect(inserted).toEqual({
				category_id: null,
				installment_code: "inst-1",
				payment_method: "credit_card",
			})

			// Verify foreign key enforcement is active after migrations
			expect(() => {
				db.prepare(
					`INSERT INTO transactions (
						description, amount, type, create_date, due_date, category_id
					) VALUES (?, ?, ?, ?, ?, ?)`
				).run("FK inválida", 50, 1, "2026-01-01T00:00:00.000Z", "2026-01-10T00:00:00.000Z", 999)
			}).toThrow()
		} finally {
			db.close()
		}
	})

	it("backfills transaction_categories and recurrence_categories when upgrading from v3 to v4", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)

			// Migrate to v3 first
			const initialApplied = await runner.run(migrationDb, sqlMigrations.slice(0, 3))
			expect(initialApplied).toBe(3)
			expect(getUserVersionPragma(db)).toBe(3)

			// Seed v3 data with legacy non-null category_id
			db.prepare("INSERT INTO categories (id, name, color, monthly_limit) VALUES (?, ?, ?, ?)").run(
				10,
				"Alimentação",
				"#22c55e",
				800
			)
			db.prepare("INSERT INTO categories (id, name, color, monthly_limit) VALUES (?, ?, ?, ?)").run(
				20,
				"Moradia",
				"#3b82f6",
				2500
			)
			db.prepare(
				`INSERT INTO transactions (
					id, description, amount, type, create_date, due_date, payment_date,
					category_id, current_installment, installments, installment_code
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
			).run(
				100,
				"Supermercado",
				320,
				1,
				"2026-02-01T00:00:00.000Z",
				"2026-02-01T00:00:00.000Z",
				null,
				10,
				null,
				null,
				null
			)

			db.prepare(
				`INSERT INTO recurrences (
					id, description, amount, type, create_date, due_date, category_id, next_execution_date
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
			).run(
				200,
				"Aluguel",
				1800,
				1,
				"2026-02-01T00:00:00.000Z",
				"2026-02-05T00:00:00.000Z",
				20,
				"2026-03-05T00:00:00.000Z"
			)

			// Upgrade to v6
			const upgradedCount = await runner.run(migrationDb, sqlMigrations)

			expect(upgradedCount).toBe(3)
			expect(getUserVersionPragma(db)).toBe(6)
			expect(getForeignKeysPragma(db)).toBe(1)
			expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([])

			const txCategories = db.prepare("SELECT transaction_id, category_id FROM transaction_categories").all()
			const recCategories = db.prepare("SELECT recurrence_id, category_id FROM recurrence_categories").all()

			expect(txCategories).toEqual([{ transaction_id: 100, category_id: 10 }])
			expect(recCategories).toEqual([{ recurrence_id: 200, category_id: 20 }])
		} finally {
			db.close()
		}
	})

	it("preserves plannings, locks, and all existing transaction/recurrence columns across v3 to v4 reconstruction", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)

			await runner.run(migrationDb, sqlMigrations.slice(0, 3))

			db.prepare("INSERT INTO categories (id, name, color, monthly_limit) VALUES (?, ?, ?, ?)").run(
				10,
				"Alimentação",
				"green",
				800
			)
			db.prepare("INSERT INTO plannings (id, amount, category_id, month, year) VALUES (?, ?, ?, ?, ?)").run(
				50,
				800,
				10,
				4,
				2026
			)
			db.prepare("INSERT INTO locks (key, expires_at) VALUES (?, ?)").run(
				"recurrence_processor",
				"2026-04-15T23:59:59.999Z"
			)
			db.prepare(
				`INSERT INTO transactions (
					id, description, amount, type, create_date, due_date, payment_date,
					category_id, current_installment, installments, installment_code
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
			).run(
				101,
				"Notebook",
				3000,
				1,
				"2026-04-01T00:00:00.000Z",
				"2026-04-10T00:00:00.000Z",
				"2026-04-09T12:00:00.000Z",
				10,
				1,
				10,
				"inst-notebook"
			)
			db.prepare(
				`INSERT INTO recurrences (
					id, description, amount, type, create_date, due_date, category_id, next_execution_date
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
			).run(
				201,
				"Academia",
				120,
				1,
				"2026-01-01T00:00:00.000Z",
				"2026-01-05T00:00:00.000Z",
				10,
				"2026-05-05T00:00:00.000Z"
			)

			const upgradedCount = await runner.run(migrationDb, sqlMigrations)

			expect(upgradedCount).toBe(3)
			expect(getUserVersionPragma(db)).toBe(6)
			expect(getForeignKeysPragma(db)).toBe(1)
			expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([])
			expect(db.prepare("SELECT id, amount, category_id, month, year FROM plannings").all()).toEqual([
				{ id: 50, amount: 800, category_id: 10, month: 4, year: 2026 },
			])
			expect(db.prepare("SELECT * FROM locks").all()).toEqual([
				{ key: "recurrence_processor", expires_at: "2026-04-15T23:59:59.999Z" },
			])
			const transactions = db.prepare("SELECT * FROM transactions").all() as Array<Record<string, unknown>>
			expect(transactions).toHaveLength(1)
			expect(transactions[0]).toMatchObject({
				id: 101,
				description: "Notebook",
				amount: 3000,
				type: 1,
				create_date: "2026-04-01T00:00:00.000Z",
				due_date: "2026-04-10T00:00:00.000Z",
				payment_date: "2026-04-09T12:00:00.000Z",
				category_id: 10,
				current_installment: 1,
				installments: 10,
				installment_code: "inst-notebook",
				payment_method: null,
			})
			expect(typeof transactions[0].sync_id).toBe("string")
			expect(transactions[0].updated_at_hlc).toBe("")
		} finally {
			db.close()
		}
	})

	it("is idempotent when no migrations are pending and still ensures foreign keys are enabled", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)

			await runner.run(migrationDb)
			db.prepare("INSERT INTO categories (id, name, color, monthly_limit) VALUES (?, ?, ?, ?)").run(
				1,
				"Salário",
				"#10b981",
				null
			)

			// Simulate a connection where foreign_keys starts disabled
			db.exec("PRAGMA foreign_keys = OFF;")
			expect(getForeignKeysPragma(db)).toBe(0)

			const secondRunCount = await runner.run(migrationDb)

			expect(secondRunCount).toBe(0)
			expect(getUserVersionPragma(db)).toBe(6)
			expect(getForeignKeysPragma(db)).toBe(1)
			expect(db.prepare("SELECT id, name FROM categories").all()).toEqual([{ id: 1, name: "Salário" }])
		} finally {
			db.close()
		}
	})

	it("rolls back failing migration SQL, preserves user_version, and re-enables foreign keys", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)
			const v1Only = sqlMigrations.slice(0, 1)

			await runner.run(migrationDb, v1Only)
			expect(getUserVersionPragma(db)).toBe(1)

			const brokenMigrations: SqlMigration[] = [
				...v1Only,
				{
					version: 2,
					sql: "INSERT INTO categories (name, color) VALUES ('Parcial', '#000000'); THIS IS INVALID SQL;",
				},
			]

			await expect(runner.run(migrationDb, brokenMigrations)).rejects.toThrow()

			expect(getUserVersionPragma(db)).toBe(1)
			expect(getForeignKeysPragma(db)).toBe(1)
			expect(db.prepare("SELECT * FROM categories").all()).toEqual([])
		} finally {
			db.close()
		}
	})

	it("throws when PRAGMA foreign_key_check detects violations, restores foreign keys, and rolls back user_version", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)
			const v1Only = sqlMigrations.slice(0, 1)

			await runner.run(migrationDb, v1Only)
			expect(getUserVersionPragma(db)).toBe(1)

			const invalidFkMigrations: SqlMigration[] = [
				...v1Only,
				{
					version: 2,
					sql: "INSERT INTO plannings (amount, category_id, month, year) VALUES (500, 999, 1, 2026);",
				},
			]

			await expect(runner.run(migrationDb, invalidFkMigrations)).rejects.toThrow(/foreign key/i)
			expect(getForeignKeysPragma(db)).toBe(1)
			expect(getUserVersionPragma(db)).toBe(1)
			await expect(runner.run(migrationDb, invalidFkMigrations)).rejects.toThrow(/foreign key/i)
		} finally {
			db.close()
		}
	})

	it("rolls back all migrations in a batch when a later migration fails", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)
			const batchWithFailure: SqlMigration[] = [
				sqlMigrations[0],
				{
					version: 2,
					sql: "CREATE TABLE partial_table (id INTEGER PRIMARY KEY); INVALID SQL STATEMENT;",
				},
			]

			await expect(runner.run(migrationDb, batchWithFailure)).rejects.toThrow()

			expect(getUserVersionPragma(db)).toBe(0)
			expect(getForeignKeysPragma(db)).toBe(1)
			const tables = db
				.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
				.all()
			expect(tables).toEqual([])
		} finally {
			db.close()
		}
	})

	it("sorts unsorted migrations in ascending version order", async () => {
		const db = new DatabaseSync(":memory:")
		try {
			const migrationDb = createNodeSqliteMigrationDatabase(db)
			const reversed = [...sqlMigrations].reverse()

			const appliedCount = await runner.run(migrationDb, reversed)

			expect(appliedCount).toBe(6)
			expect(getUserVersionPragma(db)).toBe(6)
			expect(getForeignKeysPragma(db)).toBe(1)
		} finally {
			db.close()
		}
	})
})
