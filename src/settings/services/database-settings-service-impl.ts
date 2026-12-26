import { invoke } from "@tauri-apps/api/core"
import { open } from "@tauri-apps/plugin-dialog"
import { relaunch } from "@tauri-apps/plugin-process"
import { DatabaseInfo } from "../../database/interfaces/database-info.interface"
import { IDatabaseService } from "../../database/interfaces/database-service.interface"
import { databaseService } from "../../database/services/database-service-impl"
import { Logger } from "../../logger/logger.service"
import { DatabaseMoveDestination } from "../entities/database-move-destination.interface"
import { DatabaseSettingsService } from "./database-settings.service"

const pickDatabaseFolder = async (): Promise<string | null> => {
	const selected = await open({
		directory: true,
		multiple: false,
		title: "Selecionar pasta para salvar o banco de dados",
	})

	return typeof selected === "string" ? selected : null
}

export class DatabaseSettingsServiceImpl implements DatabaseSettingsService {
	constructor(
		private readonly database: IDatabaseService,
		private readonly invokeCommand: typeof invoke = invoke,
		private readonly pickDirectory: () => Promise<string | null> = pickDatabaseFolder,
		private readonly relaunchApp: () => Promise<void> = relaunch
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

	private async reopenAfterError(): Promise<void> {
		try {
			await this.database.init()
		} catch (error) {
			Logger.error("Falha ao reabrir o banco de dados após erro:", error)
		}
	}
}

export const databaseSettingsService = new DatabaseSettingsServiceImpl(databaseService)
