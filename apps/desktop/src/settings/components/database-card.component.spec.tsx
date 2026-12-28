import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DatabaseCard } from "./database-card.component"

const mocks = vi.hoisted(() => ({
	getInfo: vi.fn(),
	pickFolder: vi.fn(),
	checkMoveDestination: vi.fn(),
	moveDatabase: vi.fn(),
	deleteDatabase: vi.fn(),
	exportBackup: vi.fn(),
	importBackup: vi.fn(),
	toastPromise: vi.fn(),
	toastSuccess: vi.fn(),
	toastError: vi.fn(),
}))

vi.mock("../services/database-settings-service-impl", () => ({
	databaseSettingsService: {
		getInfo: mocks.getInfo,
		pickFolder: mocks.pickFolder,
		checkMoveDestination: mocks.checkMoveDestination,
		moveDatabase: mocks.moveDatabase,
		deleteDatabase: mocks.deleteDatabase,
		exportBackup: mocks.exportBackup,
		importBackup: mocks.importBackup,
	},
}))

vi.mock("sonner", () => ({
	toast: {
		promise: mocks.toastPromise,
		success: mocks.toastSuccess,
		error: mocks.toastError,
	},
}))

const databaseInfo = {
	path: "/home/user/.config/cash-fluence/cash_fluence.db",
	url: "sqlite:/home/user/.config/cash-fluence/cash_fluence.db",
	isCustom: false,
}

const renderDatabaseCard = () => {
	const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
	const invalidateQueriesSpy = vi.spyOn(queryClient, "invalidateQueries")

	const utils = render(
		<QueryClientProvider client={queryClient}>
			<DatabaseCard />
		</QueryClientProvider>
	)

	return { ...utils, queryClient, invalidateQueriesSpy }
}

describe("DatabaseCard", () => {
	beforeEach(() => {
		mocks.getInfo.mockReset().mockResolvedValue(databaseInfo)
		mocks.pickFolder.mockReset().mockResolvedValue(null)
		mocks.checkMoveDestination.mockReset()
		mocks.moveDatabase.mockReset().mockResolvedValue(undefined)
		mocks.deleteDatabase.mockReset().mockResolvedValue(undefined)
		mocks.exportBackup.mockReset().mockResolvedValue({ canceled: true })
		mocks.importBackup.mockReset().mockResolvedValue({ canceled: true })
		mocks.toastPromise
			.mockReset()
			.mockImplementation((promiseOrFn: unknown) =>
				typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn
			)
		mocks.toastSuccess.mockReset()
		mocks.toastError.mockReset()
	})

	it("loads and displays the current database file path", async () => {
		renderDatabaseCard()

		expect(await screen.findByText(databaseInfo.path)).toBeInTheDocument()
	})

	it("moves the database to the selected folder when there is no destination file", async () => {
		const user = userEvent.setup()
		mocks.pickFolder.mockResolvedValueOnce("/home/user/Documentos")
		mocks.checkMoveDestination.mockResolvedValueOnce({
			targetPath: "/home/user/Documentos/cash_fluence.db",
			exists: false,
			isSameLocation: false,
		})
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Alterar local" }))

		expect(mocks.checkMoveDestination).toHaveBeenCalledWith("/home/user/Documentos")
		expect(mocks.moveDatabase).toHaveBeenCalledWith("/home/user/Documentos", false)
	})

	it("does nothing when the folder picker is canceled", async () => {
		const user = userEvent.setup()
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Alterar local" }))

		expect(mocks.pickFolder).toHaveBeenCalledTimes(1)
		expect(mocks.checkMoveDestination).not.toHaveBeenCalled()
		expect(mocks.moveDatabase).not.toHaveBeenCalled()
	})

	it("does not move when the selected folder is already the current location", async () => {
		const user = userEvent.setup()
		mocks.pickFolder.mockResolvedValueOnce("/home/user/.config/cash-fluence")
		mocks.checkMoveDestination.mockResolvedValueOnce({
			targetPath: databaseInfo.path,
			exists: true,
			isSameLocation: true,
		})
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Alterar local" }))

		expect(mocks.toastError).toHaveBeenCalledWith("O banco de dados já está salvo nesta pasta.")
		expect(mocks.moveDatabase).not.toHaveBeenCalled()
	})

	it("asks for confirmation before overwriting a database in the selected folder", async () => {
		const user = userEvent.setup()
		mocks.pickFolder.mockResolvedValueOnce("/home/user/Documentos")
		mocks.checkMoveDestination.mockResolvedValueOnce({
			targetPath: "/home/user/Documentos/cash_fluence.db",
			exists: true,
			isSameLocation: false,
		})
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Alterar local" }))
		const dialog = await screen.findByRole("dialog")
		expect(within(dialog).getByText("/home/user/Documentos/cash_fluence.db")).toBeInTheDocument()
		expect(mocks.moveDatabase).not.toHaveBeenCalled()

		await user.click(within(dialog).getByRole("button", { name: "Sobrescrever" }))

		expect(mocks.moveDatabase).toHaveBeenCalledWith("/home/user/Documentos", true)
	})

	it("does not overwrite when the overwrite dialog is canceled", async () => {
		const user = userEvent.setup()
		mocks.pickFolder.mockResolvedValueOnce("/home/user/Documentos")
		mocks.checkMoveDestination.mockResolvedValueOnce({
			targetPath: "/home/user/Documentos/cash_fluence.db",
			exists: true,
			isSameLocation: false,
		})
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Alterar local" }))
		const dialog = await screen.findByRole("dialog")
		await user.click(within(dialog).getByRole("button", { name: "Cancelar" }))

		expect(mocks.moveDatabase).not.toHaveBeenCalled()
	})

	it("asks for confirmation before deleting the database", async () => {
		const user = userEvent.setup()
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Excluir banco de dados" }))
		const dialog = await screen.findByRole("dialog")
		expect(within(dialog).getByText(/Todos os dados serão excluídos permanentemente/)).toBeInTheDocument()
		expect(mocks.deleteDatabase).not.toHaveBeenCalled()

		await user.click(within(dialog).getByRole("button", { name: "Excluir banco de dados" }))

		expect(mocks.deleteDatabase).toHaveBeenCalledTimes(1)
	})

	it("does not delete when the delete dialog is canceled", async () => {
		const user = userEvent.setup()
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Excluir banco de dados" }))
		const dialog = await screen.findByRole("dialog")
		await user.click(within(dialog).getByRole("button", { name: "Cancelar" }))

		expect(mocks.deleteDatabase).not.toHaveBeenCalled()
	})

	it("exports a JSON backup, shows a success toast and re-enables buttons", async () => {
		const user = userEvent.setup()
		let resolveExport!: (value: { canceled: boolean; filePath?: string }) => void
		mocks.exportBackup.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolveExport = resolve
				})
		)
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		const exportButton = screen.getByRole("button", { name: "Exportar backup" })
		const importButton = screen.getByRole("button", { name: "Importar backup" })

		await user.click(exportButton)

		expect(exportButton).toBeDisabled()
		expect(importButton).toBeDisabled()

		resolveExport({ canceled: false, filePath: "/tmp/backup.json" })

		await waitFor(() => {
			expect(mocks.toastSuccess).toHaveBeenCalledWith("Backup exportado com sucesso")
			expect(exportButton).toBeEnabled()
			expect(importButton).toBeEnabled()
		})
	})

	it("skips success toast and re-enables buttons when backup export is canceled", async () => {
		const user = userEvent.setup()
		mocks.exportBackup.mockResolvedValueOnce({ canceled: true })
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		const exportButton = screen.getByRole("button", { name: "Exportar backup" })
		await user.click(exportButton)

		await waitFor(() => {
			expect(mocks.exportBackup).toHaveBeenCalledTimes(1)
			expect(exportButton).toBeEnabled()
		})
		expect(mocks.toastSuccess).not.toHaveBeenCalled()
		expect(mocks.toastError).not.toHaveBeenCalled()
	})

	it("shows an error toast and re-enables buttons when backup export fails", async () => {
		const user = userEvent.setup()
		mocks.exportBackup.mockRejectedValueOnce(new Error("Permissão negada"))
		renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		const exportButton = screen.getByRole("button", { name: "Exportar backup" })
		await user.click(exportButton)

		await waitFor(() => {
			expect(mocks.toastError).toHaveBeenCalledWith("Permissão negada")
			expect(exportButton).toBeEnabled()
		})
		expect(mocks.toastSuccess).not.toHaveBeenCalled()
	})

	it("asks for confirmation before importing and does not import when canceled", async () => {
		const user = userEvent.setup()
		const { invalidateQueriesSpy } = renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Importar backup" }))
		const dialog = await screen.findByRole("dialog")
		expect(
			within(dialog).getByText(
				/substituirá todos os dados atuais \(categorias, transações, planejamentos e recorrências\)/i
			)
		).toBeInTheDocument()
		expect(mocks.importBackup).not.toHaveBeenCalled()

		await user.click(within(dialog).getByRole("button", { name: "Cancelar" }))

		expect(mocks.importBackup).not.toHaveBeenCalled()
		expect(invalidateQueriesSpy).not.toHaveBeenCalled()
	})

	it("imports backup after confirmation, invalidates queries, shows toast and re-enables buttons", async () => {
		const user = userEvent.setup()
		let resolveImport!: (value: { canceled: boolean; summary?: unknown }) => void
		mocks.importBackup.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolveImport = resolve
				})
		)
		const { invalidateQueriesSpy } = renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		const exportButton = screen.getByRole("button", { name: "Exportar backup" })
		const importButton = screen.getByRole("button", { name: "Importar backup" })

		await user.click(importButton)
		const dialog = await screen.findByRole("dialog")
		await user.click(within(dialog).getByRole("button", { name: "Importar backup" }))

		expect(mocks.importBackup).toHaveBeenCalledTimes(1)
		expect(exportButton).toBeDisabled()
		expect(importButton).toBeDisabled()

		resolveImport({
			canceled: false,
			summary: {
				categories: 1,
				transactions: 2,
				transactionCategories: 2,
				plannings: 0,
				recurrences: 0,
				recurrenceCategories: 0,
			},
		})

		await waitFor(() => {
			expect(mocks.toastSuccess).toHaveBeenCalledWith("Backup importado com sucesso")
			expect(invalidateQueriesSpy).toHaveBeenCalledTimes(1)
			expect(exportButton).toBeEnabled()
			expect(importButton).toBeEnabled()
		})
	})

	it("skips success toast and query invalidation when import file picker is canceled", async () => {
		const user = userEvent.setup()
		mocks.importBackup.mockResolvedValueOnce({ canceled: true })
		const { invalidateQueriesSpy } = renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		const importButton = screen.getByRole("button", { name: "Importar backup" })
		await user.click(importButton)
		const dialog = await screen.findByRole("dialog")
		await user.click(within(dialog).getByRole("button", { name: "Importar backup" }))

		await waitFor(() => {
			expect(mocks.importBackup).toHaveBeenCalledTimes(1)
			expect(importButton).toBeEnabled()
		})
		expect(mocks.toastSuccess).not.toHaveBeenCalled()
		expect(mocks.toastError).not.toHaveBeenCalled()
		expect(invalidateQueriesSpy).not.toHaveBeenCalled()
	})

	it("shows an error toast, skips query invalidation and re-enables buttons when backup import fails", async () => {
		const user = userEvent.setup()
		mocks.importBackup.mockRejectedValueOnce(new Error("Arquivo de backup inválido: JSON malformado."))
		const { invalidateQueriesSpy } = renderDatabaseCard()
		await screen.findByText(databaseInfo.path)

		const importButton = screen.getByRole("button", { name: "Importar backup" })
		await user.click(importButton)
		const dialog = await screen.findByRole("dialog")
		await user.click(within(dialog).getByRole("button", { name: "Importar backup" }))

		await waitFor(() => {
			expect(mocks.toastError).toHaveBeenCalledWith("Arquivo de backup inválido: JSON malformado.")
			expect(importButton).toBeEnabled()
		})
		expect(mocks.toastSuccess).not.toHaveBeenCalled()
		expect(invalidateQueriesSpy).not.toHaveBeenCalled()
	})
})
