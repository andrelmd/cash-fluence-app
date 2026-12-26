import { SqliteAdapter } from "../adapters/sqlite.adapter"
import { DatabaseService } from "./database.service"

const sqliteAdapter = new SqliteAdapter()

export const databaseService = new DatabaseService(sqliteAdapter)
