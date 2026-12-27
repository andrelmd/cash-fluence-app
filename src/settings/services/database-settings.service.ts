import { DatabaseInfo } from "../../database/interfaces/database-info.interface"
import { DatabaseMoveDestination } from "../entities/database-move-destination.interface"

export interface DatabaseSettingsService {
	getInfo(): Promise<DatabaseInfo>
	pickFolder(): Promise<string | null>
	checkMoveDestination(targetFolder: string): Promise<DatabaseMoveDestination>
	moveDatabase(targetFolder: string, overwrite: boolean): Promise<void>
	deleteDatabase(): Promise<void>
	resetDatabaseLocation(): Promise<void>
}
