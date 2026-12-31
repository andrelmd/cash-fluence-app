import { LogLevel, LoggerAdapter } from "../interfaces/logger-adapter.interface"
import { Logger } from "../interfaces/logger.interface"

export class LoggerService implements Logger {
	constructor(
		private readonly adapter: LoggerAdapter,
		private readonly now: () => Date = () => new Date()
	) {}

	info(...params: unknown[]): void {
		this.adapter.write("INFO", this.format("INFO", params))
	}

	error(...params: unknown[]): void {
		this.adapter.write("ERROR", this.format("ERROR", params))
	}

	private format(level: LogLevel, params: unknown[]): string {
		const body = params
			.map((item) => {
				if (typeof item === "string") return item
				if (item instanceof Error) return item.message || item.name
				return JSON.stringify(item)
			})
			.join(" ")
		return `[${this.now().toISOString()}] [${level}]: ${body}`
	}
}
