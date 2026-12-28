import { sqlMigrations, type SqlMigration } from "./migrations.generated"

export interface SqlMigrationDatabase {
	exec(sql: string): Promise<void> | void
	getUserVersion(): Promise<number> | number
	checkForeignKeys(): Promise<unknown[]> | unknown[]
}

export class SqlMigrationRunner {
	async run(db: SqlMigrationDatabase, migrations: readonly SqlMigration[] = sqlMigrations): Promise<number> {
		const currentVersion = await db.getUserVersion()
		const pending = migrations
			.filter((migration) => migration.version > currentVersion)
			.sort((a, b) => a.version - b.version)

		if (pending.length === 0) {
			await db.exec("PRAGMA foreign_keys = ON;")
			return 0
		}

		for (const migration of pending) {
			if (!Number.isInteger(migration.version) || migration.version < 0) {
				throw new Error(`Invalid SQL migration version: ${migration.version}`)
			}
		}

		await db.exec("PRAGMA foreign_keys = OFF;")

		try {
			await db.exec("BEGIN IMMEDIATE;")

			try {
				for (const migration of pending) {
					await db.exec(migration.sql)
					await db.exec(`PRAGMA user_version = ${migration.version};`)
				}

				const violations = await db.checkForeignKeys()
				if (violations.length > 0) {
					throw new Error(`Foreign key violations detected after migrations: ${JSON.stringify(violations)}`)
				}

				await db.exec("COMMIT;")
			} catch (error) {
				try {
					await db.exec("ROLLBACK;")
				} catch {
					// Preserve original migration failure if rollback also fails
				}
				throw error
			}
		} catch (error) {
			try {
				await db.exec("PRAGMA foreign_keys = ON;")
			} catch {
				// Preserve original error if restoring foreign_keys also fails
			}
			throw error
		}

		await db.exec("PRAGMA foreign_keys = ON;")
		return pending.length
	}
}
