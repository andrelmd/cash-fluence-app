import { LoggerService, createCoreServices } from "@cash-fluence/core"
import { SqliteAdapter } from "../database/adapters/sqlite.adapter"
import { TauriLoggerAdapter } from "../logger/adapters/tauri-logger.adapter"

const tauriLogger = new LoggerService(new TauriLoggerAdapter())
const sqliteAdapter = new SqliteAdapter(tauriLogger)

export const coreServices = createCoreServices({
	databaseAdapter: sqliteAdapter,
	logger: tauriLogger,
})
