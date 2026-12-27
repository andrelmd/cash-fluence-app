import { BackupService, DatabaseService, Logger } from "@cash-fluence/core"
import { invoke } from "@tauri-apps/api/core"
import { open, save } from "@tauri-apps/plugin-dialog"
import { relaunch } from "@tauri-apps/plugin-process"
import dayjs from "dayjs"
import { DatabaseInfo } from "../../database/interfaces/database-info.interface"
import { coreServices } from "../../services/core-services-impl"
import { DatabaseMoveDestination } from "../entities/database-move-destination.interface"
import { BackupExportResult, BackupImportResult, DatabaseSettingsService } from "./database-settings.service"

const pickDatabaseFolder = async (): Promise<string | null> => {
	const selected = await open({
		directory: true,
		multiple: false,
		title: "Selecionar pasta para salvar o banco de dados",
	})

	return typeof selected === "string" ? selected : null
}

const saveBackupFilePath = async (defaultPath: string): Promise<string | null> => {
	const selected = await save({
		title: "Exportar backup",
		defaultPath,
		filters: [{ name: "JSON", extensions: ["json"] }],
	})

	return typeof selected === "string" ? selected : null
}

const pickBackupFilePath = async (): Promise<string | null> => {
	const selected = await open({
		title: "Importar backup",
		multiple: false,
		filters: [{ name: "JSON", extensions: ["json"] }],
	})

	return typeof selected === "string" ? selected : null
}

export class DatabaseSettingsServiceImpl implements DatabaseSettingsService {
	constructor(
		private readonly database: DatabaseService,
		private readonly logger: Logger,
		private readonly invokeCommand: typeof invoke = invoke,
		private readonly pickDirectory: () => Promise<string | null> = pickDatabaseFolder,
		private readonly relaunchApp: () => Promise<void> = relaunch,
		private readonly backupService: BackupService = coreServices.backupService,
		private readonly saveBackupPath: (defaultPath: string) => Promise<string | null> = saveBackupFilePath,
		private readonly pickBackupPath: () => Promise<string | null> = pickBackupFilePath
	) {}

	async getInfo(): Promise<DatabaseInfo> {
		return await this.invokeCommand<DatabaseInfo>("get_database_info")
	}

	async pickFolder(): Promise<string | null> {
		return await this.pickDirectory()
	}

	async checkMoveDestination(targetFolder: string): Promise<DatabaseMoveDestination> {
		return await this.invokeCommand<DatabaseMoveDestination>("check_move_destination", {
			targetFolder,
		})
	}

	async moveDatabase(targetFolder: string, overwrite: boolean): Promise<void> {
		await this.database.close()

		try {
			await this.invokeCommand("move_database", { targetFolder, overwrite })
			await this.relaunchApp()
		} catch (error) {
			await this.reopenAfterError()
			throw error
		}
	}

	async deleteDatabase(): Promise<void> {
		await this.database.close()

		try {
			await this.invokeCommand("delete_database")
			await this.relaunchApp()
		} catch (error) {
			await this.reopenAfterError()
			throw error
		}
	}

	async resetDatabaseLocation(): Promise<void> {
		await this.invokeCommand("reset_database_location")
		await this.relaunchApp()
	}

	async exportBackup(): Promise<BackupExportResult> {
		const defaultPath = `cash-fluence-backup-${dayjs().format("YYYY-MM-DD")}.json`
		const filePath = await this.saveBackupPath(defaultPath)
		if (!filePath) {
			return { canceled: true }
		}

		const content = await this.backupService.exportJson()
		await this.invokeCommand("write_backup_file", { path: filePath, content })
		this.logger.info("Backup JSON exportado com sucesso:", filePath)

		return { canceled: false, filePath }
	}

	async importBackup(): Promise<BackupImportResult> {
		const filePath = await this.pickBackupPath()
		if (!filePath) {
			return { canceled: true }
		}

		const rawJson = await this.invokeCommand<string>("read_backup_file", { path: filePath })
		const summary = await this.backupService.importJson(rawJson)
		this.logger.info("Backup JSON importado com sucesso:", filePath, summary)

		return { canceled: false, summary }
	}

	private async reopenAfterError(): Promise<void> {
		try {
			await this.database.init()
		} catch (error) {
			this.logger.error("Falha ao reabrir o banco de dados após erro:", error)
		}
	}
}

export const databaseSettingsService = new DatabaseSettingsServiceImpl(
	coreServices.databaseService,
	coreServices.logger,
	invoke,
	pickDatabaseFolder,
	relaunch,
	coreServices.backupService
)
