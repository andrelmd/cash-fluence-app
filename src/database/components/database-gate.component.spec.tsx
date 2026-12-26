import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DatabaseGate } from "./database-gate.component"

const mocks = vi.hoisted(() => ({
	getInfo: vi.fn(),
	resetDatabaseLocation: vi.fn(),
	init: vi.fn(),
	close: vi.fn(),
}))

vi.mock("../services/database-service-impl", () => ({
	databaseService: {
		init: mocks.init,
		close: mocks.close,
	},
}))

vi.mock("../../settings/services/database-settings-service-impl", () => ({
	databaseSettingsService: {
		getInfo: mocks.getInfo,
		resetDatabaseLocation: mocks.resetDatabaseLocation,
	},
}))

const defaultInfo = {
	path: "/home/user/.config/cash-fluence/cash_fluence.db",
	url: "sqlite:/home/user/.config/cash-fluence/cash_fluence.db",
	isCustom: false,
}

const customInfo = {
	path: "/media/usb/cash_fluence.db",
	url: "sqlite:/media/usb/cash_fluence.db",
	isCustom: true,
}

describe("DatabaseGate", () => {
	beforeEach(() => {
		mocks.getInfo.mockReset().mockResolvedValue(defaultInfo)
		mocks.resetDatabaseLocation.mockReset().mockResolvedValue(undefined)
		mocks.init.mockReset().mockResolvedValue(undefined)
		mocks.close.mockReset().mockResolvedValue(undefined)
	})

	it("shows a loading state and renders children after initializing the database", async () => {
		render(
			<DatabaseGate>
				<div>Conteúdo do aplicativo</div>
			</DatabaseGate>
		)

		expect(screen.getByText("Carregando banco de dados...")).toBeInTheDocument()
		expect(await screen.findByText("Conteúdo do aplicativo")).toBeInTheDocument()
		expect(mocks.init).toHaveBeenCalledTimes(1)
	})

	it("blocks the app when the database cannot be opened and shows the configured path", async () => {
		mocks.getInfo.mockResolvedValue(customInfo)
		mocks.init.mockRejectedValueOnce("O diretório do banco de dados não está disponível: /media/usb")
		render(
			<DatabaseGate>
				<div>Conteúdo do aplicativo</div>
			</DatabaseGate>
		)

		expect(await screen.findByText("Banco de dados indisponível")).toBeInTheDocument()
		expect(screen.getByText(customInfo.path)).toBeInTheDocument()
		expect(screen.getByText("O diretório do banco de dados não está disponível: /media/usb")).toBeInTheDocument()
		expect(screen.queryByText("Conteúdo do aplicativo")).not.toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Usar local padrão" })).toBeInTheDocument()
	})

	it("retries initialization and unlocks the app when the path becomes available", async () => {
		const user = userEvent.setup()
		mocks.init.mockRejectedValueOnce("directory unavailable").mockResolvedValueOnce(undefined)
		render(
			<DatabaseGate>
				<div>Conteúdo do aplicativo</div>
			</DatabaseGate>
		)

		const retryButton = await screen.findByRole("button", { name: "Tentar novamente" })
		await user.click(retryButton)

		expect(await screen.findByText("Conteúdo do aplicativo")).toBeInTheDocument()
		expect(mocks.init).toHaveBeenCalledTimes(2)
	})

	it("hides the default location action when the default location itself is unavailable", async () => {
		mocks.init.mockRejectedValueOnce("unavailable")
		render(
			<DatabaseGate>
				<div>Conteúdo do aplicativo</div>
			</DatabaseGate>
		)

		expect(await screen.findByText("Banco de dados indisponível")).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Usar local padrão" })).not.toBeInTheDocument()
	})

	it("resets a custom unavailable location back to the default location", async () => {
		const user = userEvent.setup()
		mocks.getInfo.mockResolvedValue(customInfo)
		mocks.init.mockRejectedValueOnce("unavailable")
		render(
			<DatabaseGate>
				<div>Conteúdo do aplicativo</div>
			</DatabaseGate>
		)

		await user.click(await screen.findByRole("button", { name: "Usar local padrão" }))

		expect(mocks.resetDatabaseLocation).toHaveBeenCalledTimes(1)
	})
})
