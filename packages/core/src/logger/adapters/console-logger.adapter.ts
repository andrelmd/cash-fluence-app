import { LogLevel, LoggerAdapter } from "../interfaces/logger-adapter.interface"

export class ConsoleLoggerAdapter implements LoggerAdapter {
	write(level: LogLevel, formattedMessage: string): void {
		if (level === "ERROR") {
			console.error(formattedMessage)
			return
		}
		console.log(formattedMessage)
	}
}
