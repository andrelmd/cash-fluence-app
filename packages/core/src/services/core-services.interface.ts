import { Dayjs } from "dayjs"
import { BackupService } from "../backup/services/backup.service"
import { CategoryService } from "../categories/services/category.service"
import { DatabaseAdapter } from "../database/interfaces/database-adapter.interface"
import { DatabaseExecutor } from "../database/interfaces/database-executor.interface"
import { DatabaseService } from "../database/interfaces/database-service.interface"
import { LockService } from "../lock/services/lock.service"
import { Logger } from "../logger/interfaces/logger.interface"
import { PlanningsService } from "../plannings/services/plannings.service"
import { RecurrenceProcessor } from "../recurrences/services/recurrence-processor.service"
import { RecurrencesService } from "../recurrences/services/recurrences.service"
import { TransactionsService } from "../transactions/services/transactions.service"
import { IdGenerator } from "../types/id-generator.type"

export interface RecurrenceTransactionalScope {
	transactionsService: TransactionsService
	recurrencesService: RecurrencesService
}

export interface BackupTransactionalScope {
	tx: DatabaseExecutor
}

export interface CoreServices {
	databaseService: DatabaseService
	logger: Logger
	categoryService: CategoryService
	transactionsService: TransactionsService
	planningsService: PlanningsService
	recurrencesService: RecurrencesService
	recurrenceProcessor: RecurrenceProcessor
	lockService: LockService
	backupService: BackupService
}

export interface CreateCoreServicesOptions {
	databaseAdapter: DatabaseAdapter
	logger: Logger
	generateId?: IdGenerator
	now?: () => Dayjs
}
