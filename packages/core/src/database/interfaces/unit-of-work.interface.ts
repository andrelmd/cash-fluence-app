export interface UnitOfWork<TScope> {
	run<TResult>(work: (scope: TScope) => Promise<TResult>): Promise<TResult>
}
