import { DatabaseExecutor } from "./database-executor.interface"
import { TransactionRunner } from "./transaction-runner.interface"

export interface DatabaseAdapter extends DatabaseExecutor, TransactionRunner {
	init(): Promise<void>
	close(): Promise<void>
}
