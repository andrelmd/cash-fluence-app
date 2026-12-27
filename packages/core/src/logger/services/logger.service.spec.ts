import { describe, expect, it, vi } from "vitest"
import { ConsoleLoggerAdapter } from "../adapters/console-logger.adapter"
import { LoggerAdapter } from "../interfaces/logger-adapter.interface"
import { LoggerService } from "./logger.service"

describe("LoggerService", () => {
	it("formats info messages with ISO timestamp and delegates to adapter", () => {
		const write = vi.fn()
		const adapter: LoggerAdapter = { write }
		const fixedDate = new Date("2026-03-15T12:00:00.000Z")
		const logger = new LoggerService(adapter, () => fixedDate)

		logger.info("hello", { count: 2 }, 42)

		expect(write).toHaveBeenCalledTimes(1)
		expect(write).toHaveBeenCalledWith("INFO", '[2026-03-15T12:00:00.000Z] [INFO]: hello {"count":2} 42')
	})

	it("formats error messages with ISO timestamp and delegates to adapter", () => {
		const write = vi.fn()
		const adapter: LoggerAdapter = { write }
		const fixedDate = new Date("2026-03-15T12:00:00.000Z")
		const logger = new LoggerService(adapter, () => fixedDate)

		logger.error("boom", { code: "E_FAIL" })

		expect(write).toHaveBeenCalledTimes(1)
		expect(write).toHaveBeenCalledWith("ERROR", '[2026-03-15T12:00:00.000Z] [ERROR]: boom {"code":"E_FAIL"}')
	})
})

describe("ConsoleLoggerAdapter", () => {
	it("routes INFO to console.log and ERROR to console.error", () => {
		const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined)

		const adapter = new ConsoleLoggerAdapter()
		adapter.write("INFO", "info-msg")
		adapter.write("ERROR", "error-msg")

		expect(logSpy).toHaveBeenCalledWith("info-msg")
		expect(errorSpy).toHaveBeenCalledWith("error-msg")

		logSpy.mockRestore()
		errorSpy.mockRestore()
	})
})
