import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DatabaseCard } from "./database-card.component"

const mocks = vi.hoisted(() => ({
	getInfo: vi.fn(),
	pickFolder: vi.fn(),
	checkMoveDestination: vi.fn(),
	moveDatabase: vi.fn(),
	deleteDatabase: vi.fn(),
	toastPromise: vi.fn(),
	toastError: vi.fn(),
}))

vi.mock("../services/database-settings-service-impl", () => ({
	databaseSettingsService: {
		getInfo: mocks.getInfo,
		pickFolder: mocks.pickFolder,
		checkMoveDestination: mocks.checkMoveDestination,
		moveDatabase: mocks.moveDatabase,
		deleteDatabase: mocks.deleteDatabase,
	},
}))

vi.mock("sonner", () => ({
	toast: {
		promise: mocks.toastPromise,
		error: mocks.toastError,
	},
}))

const databaseInfo = {
	path: "/home/user/.config/cash-fluence/cash_fluence.db",
	url: "sqlite:/home/user/.config/cash-fluence/cash_fluence.db",
	isCustom: false,
}

describe("DatabaseCard", () => {
	beforeEach(() => {
		mocks.getInfo.mockReset().mockResolvedValue(databaseInfo)
		mocks.pickFolder.mockReset().mockResolvedValue(null)
		mocks.checkMoveDestination.mockReset()
		mocks.moveDatabase.mockReset().mockResolvedValue(undefined)
		mocks.deleteDatabase.mockReset().mockResolvedValue(undefined)
		mocks.toastPromise
			.mockReset()
			.mockImplementation((promiseOrFn: unknown) =>
				typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn
			)
		mocks.toastError.mockReset()
	})

	it("loads and displays the current database file path", async () => {
		render(<DatabaseCard />)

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
		render(<DatabaseCard />)
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Alterar local" }))

		expect(mocks.checkMoveDestination).toHaveBeenCalledWith("/home/user/Documentos")
		expect(mocks.moveDatabase).toHaveBeenCalledWith("/home/user/Documentos", false)
	})

	it("does nothing when the folder picker is canceled", async () => {
		const user = userEvent.setup()
		render(<DatabaseCard />)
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
		render(<DatabaseCard />)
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
		render(<DatabaseCard />)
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
		render(<DatabaseCard />)
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Alterar local" }))
		const dialog = await screen.findByRole("dialog")
		await user.click(within(dialog).getByRole("button", { name: "Cancelar" }))

		expect(mocks.moveDatabase).not.toHaveBeenCalled()
	})

	it("asks for confirmation before deleting the database", async () => {
		const user = userEvent.setup()
		render(<DatabaseCard />)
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
		render(<DatabaseCard />)
		await screen.findByText(databaseInfo.path)

		await user.click(screen.getByRole("button", { name: "Excluir banco de dados" }))
		const dialog = await screen.findByRole("dialog")
		await user.click(within(dialog).getByRole("button", { name: "Cancelar" }))

		expect(mocks.deleteDatabase).not.toHaveBeenCalled()
	})
})
