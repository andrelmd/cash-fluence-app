import { SqliteAdapter } from "../adapters/sqlite.adpater"
import { DatabaseService } from "./database-service"

const sqliteAdapter = new SqliteAdapter()

export const databaseService = new DatabaseService(sqliteAdapter)
