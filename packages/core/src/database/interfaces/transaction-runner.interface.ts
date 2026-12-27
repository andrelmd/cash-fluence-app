import { DatabaseExecutor } from "./database-executor.interface"

export interface TransactionRunner {
	runInTransaction<TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>): Promise<TResult>
}
