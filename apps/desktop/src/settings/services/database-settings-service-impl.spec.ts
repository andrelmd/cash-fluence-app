import { BackupImportSummary, BackupService, Logger } from "@cash-fluence/core"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { DatabaseInfo } from "../../database/interfaces/database-info.interface"
import { DatabaseSettingsServiceImpl } from "./database-settings-service-impl"

vi.mock("@tauri-apps/api/core", () => ({
	invoke: vi.fn(async () => undefined),
}))

const databaseInfo: DatabaseInfo = {
	path: "/home/user/cash_fluence.db",
	url: "sqlite:/home/user/cash_fluence.db",
	isCustom: false,
}

const mocks = vi.hoisted(() => ({
	close: vi.fn(),
	init: vi.fn(),
	loggerInfo: vi.fn(),
	loggerError: vi.fn(),
	invokeCommand: vi.fn(),
	pickDirectory: vi.fn(),
	relaunchApp: vi.fn(),
	exportJson: vi.fn(),
	importJson: vi.fn(),
	saveBackupPath: vi.fn(),
	pickBackupPath: vi.fn(),
}))

describe("DatabaseSettingsServiceImpl", () => {
	const createService = () => {
		const database = {
			init: mocks.init,
			close: mocks.close,
			find: vi.fn(),
			findOne: vi.fn(),
			sum: vi.fn(),
			save: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
			upsert: vi.fn(),
			runInTransaction: vi.fn(),
		}

		const logger: Logger = {
			info: mocks.loggerInfo,
			error: mocks.loggerError,
		}

		const backupService = {
			exportJson: mocks.exportJson,
			importJson: mocks.importJson,
		} as unknown as BackupService

		return new DatabaseSettingsServiceImpl(
			database,
			logger,
			mocks.invokeCommand as never,
			mocks.pickDirectory,
			mocks.relaunchApp,
			backupService,
			mocks.saveBackupPath,
			mocks.pickBackupPath
		)
	}

	beforeEach(() => {
		mocks.close.mockReset().mockResolvedValue(undefined)
		mocks.init.mockReset().mockResolvedValue(databaseInfo)
		mocks.loggerInfo.mockReset()
		mocks.loggerError.mockReset()
		mocks.invokeCommand.mockReset()
		mocks.pickDirectory.mockReset().mockResolvedValue(null)
		mocks.relaunchApp.mockReset().mockResolvedValue(undefined)
		mocks.exportJson.mockReset().mockResolvedValue("{}")
		mocks.importJson.mockReset()
		mocks.saveBackupPath.mockReset().mockResolvedValue(null)
		mocks.pickBackupPath.mockReset().mockResolvedValue(null)
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it("returns database info and selected folder from the picker", async () => {
		mocks.invokeCommand.mockResolvedValueOnce(databaseInfo)
		mocks.pickDirectory.mockResolvedValueOnce("/tmp/database")
		const service = createService()

		await expect(service.getInfo()).resolves.toEqual(databaseInfo)
		await expect(service.pickFolder()).resolves.toBe("/tmp/database")
		expect(mocks.invokeCommand).toHaveBeenCalledWith("get_database_info")
	})

	it("checks the move destination through the backend command", async () => {
		const destination = {
			targetPath: "/tmp/database/cash_fluence.db",
			exists: true,
			isSameLocation: false,
		}
		mocks.invokeCommand.mockResolvedValueOnce(destination)
		const service = createService()

		await expect(service.checkMoveDestination("/tmp/database")).resolves.toEqual(destination)
		expect(mocks.invokeCommand).toHaveBeenCalledWith("check_move_destination", {
			targetFolder: "/tmp/database",
		})
	})

	it("closes the database, moves it and relaunches the app", async () => {
		mocks.invokeCommand.mockResolvedValueOnce(databaseInfo)
		const service = createService()

		await service.moveDatabase("/tmp/database", true)

		expect(mocks.close).toHaveBeenCalledTimes(1)
		expect(mocks.invokeCommand).toHaveBeenCalledWith("move_database", {
			targetFolder: "/tmp/database",
			overwrite: true,
		})
		expect(mocks.relaunchApp).toHaveBeenCalledTimes(1)
	})

	it("reopens the database and rethrows when moving fails", async () => {
		const error = new Error("move failed")
		mocks.invokeCommand.mockRejectedValueOnce(error)
		const service = createService()

		await expect(service.moveDatabase("/tmp/database", false)).rejects.toBe(error)
		expect(mocks.close).toHaveBeenCalledTimes(1)
		expect(mocks.init).toHaveBeenCalledTimes(1)
		expect(mocks.relaunchApp).not.toHaveBeenCalled()
	})

	it("logs when reopening the database fails after an error", async () => {
		const moveError = new Error("move failed")
		const reopenError = new Error("reopen failed")
		mocks.invokeCommand.mockRejectedValueOnce(moveError)
		mocks.init.mockRejectedValueOnce(reopenError)
		const service = createService()

		await expect(service.moveDatabase("/tmp/database", false)).rejects.toBe(moveError)
		expect(mocks.loggerError).toHaveBeenCalledWith("Falha ao reabrir o banco de dados após erro:", reopenError)
	})

	it("reopens the database and rethrows when relaunching after move fails", async () => {
		const error = new Error("relaunch failed")
		mocks.invokeCommand.mockResolvedValueOnce(databaseInfo)
		mocks.relaunchApp.mockRejectedValueOnce(error)
		const service = createService()

		await expect(service.moveDatabase("/tmp/database", false)).rejects.toBe(error)
		expect(mocks.init).toHaveBeenCalledTimes(1)
	})

	it("closes the database, deletes it and relaunches the app", async () => {
		mocks.invokeCommand.mockResolvedValueOnce(undefined)
		const service = createService()

		await service.deleteDatabase()

		expect(mocks.close).toHaveBeenCalledTimes(1)
		expect(mocks.invokeCommand).toHaveBeenCalledWith("delete_database")
		expect(mocks.relaunchApp).toHaveBeenCalledTimes(1)
	})

	it("reopens the database and rethrows when deleting fails", async () => {
		const error = new Error("delete failed")
		mocks.invokeCommand.mockRejectedValueOnce(error)
		const service = createService()

		await expect(service.deleteDatabase()).rejects.toBe(error)
		expect(mocks.init).toHaveBeenCalledTimes(1)
		expect(mocks.relaunchApp).not.toHaveBeenCalled()
	})

	it("resets the database location to the default path and relaunches the app", async () => {
		mocks.invokeCommand.mockResolvedValueOnce(databaseInfo)
		const service = createService()

		await service.resetDatabaseLocation()

		expect(mocks.invokeCommand).toHaveBeenCalledWith("reset_database_location")
		expect(mocks.relaunchApp).toHaveBeenCalledTimes(1)
	})

	it("exports JSON backup to the chosen file path", async () => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date(2026, 11, 27, 12, 0, 0))
		const jsonContent = '{"format":"cash-fluence-backup","version":1}'
		mocks.saveBackupPath.mockResolvedValueOnce("/tmp/cash-fluence-backup-2026-12-27.json")
		mocks.exportJson.mockResolvedValueOnce(jsonContent)
		mocks.invokeCommand.mockResolvedValueOnce(undefined)
		const service = createService()

		const result = await service.exportBackup()

		expect(mocks.saveBackupPath).toHaveBeenCalledWith("cash-fluence-backup-2026-12-27.json")
		expect(mocks.exportJson).toHaveBeenCalledTimes(1)
		expect(mocks.invokeCommand).toHaveBeenCalledWith("write_backup_file", {
			path: "/tmp/cash-fluence-backup-2026-12-27.json",
			content: jsonContent,
		})
		expect(mocks.loggerInfo).toHaveBeenCalledTimes(1)
		expect(result).toEqual({
			canceled: false,
			filePath: "/tmp/cash-fluence-backup-2026-12-27.json",
		})
	})

	it("returns canceled without exporting when the save dialog is canceled", async () => {
		mocks.saveBackupPath.mockResolvedValueOnce(null)
		const service = createService()

		const result = await service.exportBackup()

		expect(result).toEqual({ canceled: true })
		expect(mocks.exportJson).not.toHaveBeenCalled()
		expect(mocks.invokeCommand).not.toHaveBeenCalled()
	})

	it("rethrows when writing the backup file fails", async () => {
		const error = new Error("disk full")
		mocks.saveBackupPath.mockResolvedValueOnce("/tmp/backup.json")
		mocks.exportJson.mockResolvedValueOnce("{}")
		mocks.invokeCommand.mockRejectedValueOnce(error)
		const service = createService()

		await expect(service.exportBackup()).rejects.toBe(error)
	})

	it("reads the chosen JSON file and imports the backup", async () => {
		const rawJson = '{"format":"cash-fluence-backup","version":1}'
		const summary: BackupImportSummary = {
			categories: 2,
			transactions: 5,
			transactionCategories: 5,
			plannings: 1,
			recurrences: 1,
			recurrenceCategories: 1,
		}
		mocks.pickBackupPath.mockResolvedValueOnce("/tmp/backup.json")
		mocks.invokeCommand.mockResolvedValueOnce(rawJson)
		mocks.importJson.mockResolvedValueOnce(summary)
		const service = createService()

		const result = await service.importBackup()

		expect(mocks.pickBackupPath).toHaveBeenCalledTimes(1)
		expect(mocks.invokeCommand).toHaveBeenCalledWith("read_backup_file", { path: "/tmp/backup.json" })
		expect(mocks.importJson).toHaveBeenCalledWith(rawJson)
		expect(mocks.loggerInfo).toHaveBeenCalledTimes(1)
		expect(result).toEqual({ canceled: false, summary })
	})

	it("returns canceled without reading or importing when the file picker is canceled", async () => {
		mocks.pickBackupPath.mockResolvedValueOnce(null)
		const service = createService()

		const result = await service.importBackup()

		expect(result).toEqual({ canceled: true })
		expect(mocks.invokeCommand).not.toHaveBeenCalled()
		expect(mocks.importJson).not.toHaveBeenCalled()
	})

	it("rethrows when reading or validating the imported backup fails", async () => {
		const error = new Error("Arquivo de backup inválido")
		mocks.pickBackupPath.mockResolvedValueOnce("/tmp/invalid.json")
		mocks.invokeCommand.mockResolvedValueOnce("{invalid")
		mocks.importJson.mockRejectedValueOnce(error)
		const service = createService()

		await expect(service.importBackup()).rejects.toBe(error)
	})
})
