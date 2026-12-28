import dayjs from "dayjs"
import { BackupService } from "../backup/services/backup.service"
import { CategoryRepository } from "../categories/entities/category-repository"
import { CategoryService } from "../categories/services/category.service"
import { Tables } from "../database/constants/tables.constants"
import { DatabaseUnitOfWork } from "../database/services/database-unit-of-work.service"
import { DatabaseServiceImpl } from "../database/services/database.service"
import { LockRepository } from "../lock/entities/lock-repository"
import { LockService } from "../lock/services/lock.service"
import { PlanningRepository } from "../plannings/entities/planning-repository"
import { PlanningsService } from "../plannings/services/plannings.service"
import { RecurrenceRepository } from "../recurrences/entities/recurrence-repository"
import { RecurrenceProcessor } from "../recurrences/services/recurrence-processor.service"
import { RecurrencesService } from "../recurrences/services/recurrences.service"
import { TransactionRepository } from "../transactions/entities/transaction-repository"
import { TransactionsService } from "../transactions/services/transactions.service"
import {
	BackupTransactionalScope,
	CoreServices,
	CreateCoreServicesOptions,
	RecurrenceTransactionalScope,
} from "./core-services.interface"

export function createCoreServices(options: CreateCoreServicesOptions): CoreServices {
	const { databaseAdapter, logger, generateId = () => globalThis.crypto.randomUUID(), now = dayjs } = options

	const databaseService = new DatabaseServiceImpl(databaseAdapter)

	const categoryRepository = new CategoryRepository(databaseService, Tables.CATEGORIES)
	const transactionRepository = new TransactionRepository(databaseService, Tables.TRANSACTIONS)
	const planningRepository = new PlanningRepository(databaseService, Tables.PLANNINGS)
	const recurrenceRepository = new RecurrenceRepository(databaseService, Tables.RECURRENCES)
	const lockRepository = new LockRepository(databaseService, Tables.LOCKS)

	const categoryService = new CategoryService(categoryRepository)
	const transactionsService = new TransactionsService(transactionRepository, generateId)
	const planningsService = new PlanningsService(planningRepository)
	const recurrencesService = new RecurrencesService(recurrenceRepository)
	const lockService = new LockService(lockRepository, logger, now)

	const recurrenceUnitOfWork = new DatabaseUnitOfWork<RecurrenceTransactionalScope>(databaseService, (tx) => ({
		transactionsService: new TransactionsService(new TransactionRepository(tx, Tables.TRANSACTIONS), generateId),
		recurrencesService: new RecurrencesService(new RecurrenceRepository(tx, Tables.RECURRENCES)),
	}))

	const recurrenceProcessor = new RecurrenceProcessor(recurrencesService, recurrenceUnitOfWork, logger, now)

	const backupUnitOfWork = new DatabaseUnitOfWork<BackupTransactionalScope>(databaseService, (tx) => ({ tx }))
	const backupService = new BackupService(databaseService, backupUnitOfWork, () => now().toDate())

	return {
		databaseService,
		logger,
		categoryService,
		transactionsService,
		planningsService,
		recurrencesService,
		recurrenceProcessor,
		lockService,
		backupService,
	}
}
