export interface Logger {
	info(...params: unknown[]): void
	error(...params: unknown[]): void
}
