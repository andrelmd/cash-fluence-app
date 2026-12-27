import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { AppVersionCard } from "./app-version-card.component"

const mocks = vi.hoisted(() => ({
	getVersion: vi.fn(),
	installUpdate: vi.fn(),
	useUpdater: vi.fn(),
}))

vi.mock("@tauri-apps/api/app", () => ({
	getVersion: mocks.getVersion,
}))

vi.mock("@tauri-apps/api/core", () => ({
	invoke: vi.fn(async () => undefined),
}))

vi.mock("../../contexts/updater.context", () => ({
	useUpdater: mocks.useUpdater,
}))

vi.mock("sonner", () => ({
	toast: {
		promise: (promiseOrFn: unknown) => (typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn),
	},
}))

const buildUpdaterState = (overrides: Record<string, unknown> = {}) => ({
	updateAvailable: false,
	checking: false,
	downloading: false,
	progress: 0,
	totalSize: 0,
	updateMetadata: null,
	checkForUpdates: vi.fn(),
	installUpdate: mocks.installUpdate,
	error: null,
	...overrides,
})

describe("AppVersionCard", () => {
	beforeEach(() => {
		mocks.getVersion.mockReset().mockResolvedValue("0.6.0")
		mocks.installUpdate.mockReset().mockResolvedValue(undefined)
		mocks.useUpdater.mockReset().mockReturnValue(buildUpdaterState())
	})

	it("shows the current app version", async () => {
		render(<AppVersionCard />)

		expect(screen.getByText("Carregando...")).toBeInTheDocument()
		expect(await screen.findByText("v0.6.0")).toBeInTheDocument()
	})

	it("shows an error message when the current version cannot be loaded", async () => {
		mocks.getVersion.mockRejectedValue(new Error("version unavailable"))
		render(<AppVersionCard />)

		expect(await screen.findByText("Não foi possível obter a versão")).toBeInTheDocument()
	})

	it("shows that the app is up to date and hides the update button when no update is available", async () => {
		render(<AppVersionCard />)

		expect(await screen.findByText("Você está na versão mais recente.")).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Atualizar agora" })).not.toBeInTheDocument()
	})

	it("shows the checking status while searching for updates", async () => {
		mocks.useUpdater.mockReturnValue(buildUpdaterState({ checking: true }))
		render(<AppVersionCard />)

		expect(await screen.findByText("Verificando atualizações...")).toBeInTheDocument()
	})

	it("shows an error status when checking for updates fails", async () => {
		mocks.useUpdater.mockReturnValue(buildUpdaterState({ error: "update check failed" }))
		render(<AppVersionCard />)

		expect(await screen.findByText("Não foi possível verificar atualizações.")).toBeInTheDocument()
	})

	it("shows the available version and installs the update when clicking Atualizar agora", async () => {
		const user = userEvent.setup()
		mocks.useUpdater.mockReturnValue(
			buildUpdaterState({
				updateAvailable: true,
				updateMetadata: { version: "0.7.0" },
				totalSize: 2048,
			})
		)
		render(<AppVersionCard />)

		expect(await screen.findByText("Nova versão disponível")).toBeInTheDocument()
		expect(screen.getByText(/v0\.7\.0/)).toBeInTheDocument()
		expect(screen.getByText(/2 KB/)).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Atualizar agora" }))

		expect(mocks.installUpdate).toHaveBeenCalledTimes(1)
	})

	it("disables the update button and shows progress while downloading", async () => {
		mocks.useUpdater.mockReturnValue(
			buildUpdaterState({
				updateAvailable: true,
				updateMetadata: { version: "0.7.0" },
				downloading: true,
				progress: 512,
				totalSize: 2048,
			})
		)
		render(<AppVersionCard />)

		expect(await screen.findByRole("button", { name: "Atualizar agora" })).toBeDisabled()
		expect(screen.getByRole("progressbar")).toBeInTheDocument()
	})
})
