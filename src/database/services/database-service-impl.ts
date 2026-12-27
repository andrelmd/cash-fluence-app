import { SqliteAdapter } from "../adapters/sqlite.adapter"
import { DatabaseServiceImpl } from "./database.service"

const sqliteAdapter = new SqliteAdapter()

export const databaseService = new DatabaseServiceImpl(sqliteAdapter)
