import { ConsoleLoggerAdapter, LoggerService, createCoreServices } from "@cash-fluence/core"
import * as Crypto from "expo-crypto"
import { ExpoSqliteAdapter } from "../database/adapters/expo-sqlite.adapter"

const mobileLogger = new LoggerService(new ConsoleLoggerAdapter())
const expoSqliteAdapter = new ExpoSqliteAdapter(mobileLogger)

export const coreServices = createCoreServices({
	databaseAdapter: expoSqliteAdapter,
	logger: mobileLogger,
	generateId: () => Crypto.randomUUID(),
})
