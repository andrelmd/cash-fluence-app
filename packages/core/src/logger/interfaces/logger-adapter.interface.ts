export type LogLevel = "INFO" | "ERROR"

export interface LoggerAdapter {
	write(level: LogLevel, formattedMessage: string): void
}
