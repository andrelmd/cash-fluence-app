import { CoreServices } from "@cash-fluence/core"
import { CoreServicesProvider } from "@cash-fluence/core/react"
import { act, fireEvent, render, screen } from "@testing-library/react-native"
import { Text } from "react-native"
import { DatabaseGate } from "./database-gate.component"

const mockInit = jest.fn()
const mockClose = jest.fn()
const mockLoggerError = jest.fn()

const mockCoreServices = {
	databaseService: {
		init: mockInit,
		close: mockClose,
	},
	logger: {
		info: jest.fn(),
		error: mockLoggerError,
	},
} as unknown as CoreServices

const renderGate = () =>
	render(
		<CoreServicesProvider services={mockCoreServices}>
			<DatabaseGate>
				<Text>Conteúdo do aplicativo</Text>
			</DatabaseGate>
		</CoreServicesProvider>
	)

describe("DatabaseGate", () => {
	beforeEach(() => {
		mockInit.mockReset().mockResolvedValue(undefined)
		mockClose.mockReset().mockResolvedValue(undefined)
		mockLoggerError.mockReset()
	})

	it("shows a PT-BR loading state and renders children after initializing the database", async () => {
		let resolveInit: () => void = () => undefined
		mockInit.mockImplementationOnce(
			() =>
				new Promise<void>((resolve) => {
					resolveInit = resolve
				})
		)

		await renderGate()

		expect(screen.getByText("Carregando banco de dados...")).toBeTruthy()
		expect(screen.queryByText("Conteúdo do aplicativo")).toBeNull()

		await act(async () => {
			resolveInit()
		})

		expect(await screen.findByText("Conteúdo do aplicativo")).toBeTruthy()
		expect(mockInit).toHaveBeenCalledTimes(1)
	})

	it("shows a PT-BR error and retry screen when database initialization fails", async () => {
		mockInit.mockRejectedValueOnce(new Error("Falha ao abrir SQLite"))

		await renderGate()

		expect(await screen.findByText("Banco de dados indisponível")).toBeTruthy()
		expect(screen.getByText("Falha ao abrir SQLite")).toBeTruthy()
		expect(screen.queryByText("Conteúdo do aplicativo")).toBeNull()
		expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeTruthy()
	})

	it("retries initialization when Tentar novamente is pressed and renders children on success", async () => {
		mockInit.mockRejectedValueOnce(new Error("Falha temporária")).mockResolvedValueOnce(undefined)

		await renderGate()

		const retryButton = await screen.findByRole("button", { name: "Tentar novamente" })
		await fireEvent.press(retryButton)

		expect(await screen.findByText("Conteúdo do aplicativo")).toBeTruthy()
		expect(mockInit).toHaveBeenCalledTimes(2)
	})
})
