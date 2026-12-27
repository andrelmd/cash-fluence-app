export interface TransactionRunner {
	runInTransaction<TResult>(callback: () => Promise<TResult>): Promise<TResult>
}
