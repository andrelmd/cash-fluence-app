import { DatabaseExecutor } from "../interfaces/database-executor.interface"
import { TransactionRunner } from "../interfaces/transaction-runner.interface"
import { UnitOfWork } from "../interfaces/unit-of-work.interface"

export class DatabaseUnitOfWork<TScope> implements UnitOfWork<TScope> {
	constructor(
		private readonly transactionRunner: TransactionRunner,
		private readonly createScope: (tx: DatabaseExecutor) => TScope
	) {}

	run<TResult>(work: (scope: TScope) => Promise<TResult>): Promise<TResult> {
		return this.transactionRunner.runInTransaction((tx) => work(this.createScope(tx)))
	}
}
