import { BackupImportSummary } from "@cash-fluence/core"
import { DatabaseInfo } from "../../database/interfaces/database-info.interface"
import { DatabaseMoveDestination } from "../entities/database-move-destination.interface"

export interface BackupExportResult {
	canceled: boolean
	filePath?: string
}

export interface BackupImportResult {
	canceled: boolean
	summary?: BackupImportSummary
}

export interface DatabaseSettingsService {
	getInfo(): Promise<DatabaseInfo>
	pickFolder(): Promise<string | null>
	checkMoveDestination(targetFolder: string): Promise<DatabaseMoveDestination>
	moveDatabase(targetFolder: string, overwrite: boolean): Promise<void>
	deleteDatabase(): Promise<void>
	resetDatabaseLocation(): Promise<void>
	exportBackup(): Promise<BackupExportResult>
	importBackup(): Promise<BackupImportResult>
}
