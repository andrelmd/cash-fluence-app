import { describe, expect, it, vi } from "vitest"
import { TauriLoggerAdapter } from "./tauri-logger.adapter"

describe("TauriLoggerAdapter", () => {
	it("logs to console and invokes the tauri log command with formatted message", async () => {
		const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
		const invokeCommand = vi.fn().mockResolvedValue(undefined)
		const adapter = new TauriLoggerAdapter(invokeCommand)

		adapter.write("INFO", "[2026-01-01T00:00:00.000Z] [INFO]: hello")

		expect(consoleSpy).toHaveBeenCalledWith("[2026-01-01T00:00:00.000Z] [INFO]: hello")
		expect(invokeCommand).toHaveBeenCalledWith("log", {
			msg: "[2026-01-01T00:00:00.000Z] [INFO]: hello",
		})

		consoleSpy.mockRestore()
	})

	it("swallows tauri invoke rejections without throwing", async () => {
		const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
		const invokeCommand = vi.fn().mockRejectedValue(new Error("tauri unavailable"))
		const adapter = new TauriLoggerAdapter(invokeCommand)

		expect(() => adapter.write("ERROR", "[2026-01-01T00:00:00.000Z] [ERROR]: boom")).not.toThrow()
		await Promise.resolve()

		consoleSpy.mockRestore()
	})
})
