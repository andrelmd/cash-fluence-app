import { LogLevel, LoggerAdapter } from "@cash-fluence/core"
import { invoke } from "@tauri-apps/api/core"

export class TauriLoggerAdapter implements LoggerAdapter {
	constructor(
		private readonly invokeCommand: (cmd: string, args: { msg: string }) => Promise<unknown> = (cmd, args) =>
			invoke(cmd, args)
	) {}

	write(_level: LogLevel, formattedMessage: string): void {
		console.log(formattedMessage)
		void this.invokeCommand("log", { msg: formattedMessage }).catch(() => undefined)
	}
}
