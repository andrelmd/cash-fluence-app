import { databaseService } from "../../database/services/database-service-impl"
import { transactionsService } from "../../transactions/services/transactions-service-impl"
import { RecurrenceProcessor } from "./recurrence-processor.service"
import { recurrencesService } from "./recurrences-service-impl"

export const recurrenceProcessor = new RecurrenceProcessor(recurrencesService, transactionsService, databaseService)
