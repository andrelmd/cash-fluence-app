import { CoreServices } from "@cash-fluence/core"
import { CoreServicesProvider } from "@cash-fluence/core/react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { AppVersionCard } from "./app-version-card.component"

const mocks = vi.hoisted(() => ({
	getVersion: vi.fn(),
	installUpdate: vi.fn(),
	useUpdater: vi.fn(),
	loggerInfo: vi.fn(),
	loggerError: vi.fn(),
}))

vi.mock("@tauri-apps/api/app", () => ({
	getVersion: mocks.getVersion,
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

const mockCoreServices = {
	logger: {
		info: mocks.loggerInfo,
		error: mocks.loggerError,
	},
} as unknown as CoreServices

const renderAppVersionCard = () =>
	render(
		<CoreServicesProvider services={mockCoreServices}>
			<AppVersionCard />
		</CoreServicesProvider>
	)

describe("AppVersionCard", () => {
	beforeEach(() => {
		mocks.getVersion.mockReset().mockResolvedValue("0.6.0")
		mocks.installUpdate.mockReset().mockResolvedValue(undefined)
		mocks.useUpdater.mockReset().mockReturnValue(buildUpdaterState())
		mocks.loggerInfo.mockReset()
		mocks.loggerError.mockReset()
	})

	it("shows the current app version", async () => {
		renderAppVersionCard()

		expect(screen.getByText("Carregando...")).toBeInTheDocument()
		expect(await screen.findByText("v0.6.0")).toBeInTheDocument()
	})

	it("shows an error message and logs when the current version cannot be loaded", async () => {
		const error = new Error("version unavailable")
		mocks.getVersion.mockRejectedValue(error)
		renderAppVersionCard()

		expect(await screen.findByText("Não foi possível obter a versão")).toBeInTheDocument()
		expect(mocks.loggerError).toHaveBeenCalledWith("Falha ao obter versão do aplicativo:", error)
	})

	it("shows that the app is up to date and hides the update button when no update is available", async () => {
		renderAppVersionCard()

		expect(await screen.findByText("Você está na versão mais recente.")).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Atualizar agora" })).not.toBeInTheDocument()
	})

	it("shows the checking status while searching for updates", async () => {
		mocks.useUpdater.mockReturnValue(buildUpdaterState({ checking: true }))
		renderAppVersionCard()

		expect(await screen.findByText("Verificando atualizações...")).toBeInTheDocument()
	})

	it("shows an error status when checking for updates fails", async () => {
		mocks.useUpdater.mockReturnValue(buildUpdaterState({ error: "update check failed" }))
		renderAppVersionCard()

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
		renderAppVersionCard()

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
		renderAppVersionCard()

		expect(await screen.findByRole("button", { name: "Atualizar agora" })).toBeDisabled()
		expect(screen.getByRole("progressbar")).toBeInTheDocument()
	})
})
