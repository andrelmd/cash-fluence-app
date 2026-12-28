import { BackupImportSummary, BackupService, CoreServices } from "@cash-fluence/core"
import { CoreServicesProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import * as DocumentPicker from "expo-document-picker"
import { File } from "expo-file-system"
import * as Sharing from "expo-sharing"
import { toast } from "sonner-native"
import { ThemeProvider } from "../../contexts/theme.context"
import { BackupSettingsCard } from "./backup-settings-card.component"

const createMockBackupService = () =>
	({
		exportJson: jest.fn(async () => '{"format":"cash-fluence-backup","version":1}'),
		importJson: jest.fn(
			async (): Promise<BackupImportSummary> => ({
				categories: 1,
				transactions: 2,
				transactionCategories: 2,
				plannings: 0,
				recurrences: 0,
				recurrenceCategories: 0,
			})
		),
	}) as unknown as BackupService & {
		exportJson: jest.Mock<Promise<string>, []>
		importJson: jest.Mock<Promise<BackupImportSummary>, [string]>
	}

const renderBackupSettingsCard = async (backupService = createMockBackupService()) => {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
	})
	const invalidateQueriesSpy = jest.spyOn(queryClient, "invalidateQueries")
	const coreServices = { backupService } as unknown as CoreServices

	const utils = await render(
		<ThemeProvider>
			<CoreServicesProvider services={coreServices}>
				<QueryClientProvider client={queryClient}>
					<BackupSettingsCard />
				</QueryClientProvider>
			</CoreServicesProvider>
		</ThemeProvider>
	)

	return { ...utils, backupService, queryClient, invalidateQueriesSpy }
}

jest.setTimeout(15000)

describe("BackupSettingsCard", () => {
	beforeEach(() => {
		jest.clearAllMocks()
	})

	it("exports backup, disables buttons while processing, shows success toast and re-enables buttons", async () => {
		const backupService = createMockBackupService()
		let resolveExport!: (value: string) => void
		backupService.exportJson.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolveExport = resolve
				})
		)

		await renderBackupSettingsCard(backupService)

		const exportButton = screen.getByRole("button", { name: "Exportar backup" })
		const importButton = screen.getByRole("button", { name: "Importar backup" })

		await fireEvent.press(exportButton)

		await waitFor(() => {
			expect(exportButton.props.accessibilityState?.disabled).toBe(true)
			expect(importButton.props.accessibilityState?.disabled).toBe(true)
		})

		resolveExport('{"format":"cash-fluence-backup","version":1}')

		await waitFor(() => {
			expect(Sharing.shareAsync).toHaveBeenCalledTimes(1)
			expect(toast.success).toHaveBeenCalledWith("Backup exportado com sucesso")
			expect(exportButton.props.accessibilityState?.disabled).toBe(false)
			expect(importButton.props.accessibilityState?.disabled).toBe(false)
		})
	})

	it("shows error toast and re-enables buttons when backup export fails", async () => {
		const backupService = createMockBackupService()
		backupService.exportJson.mockRejectedValueOnce(new Error("Falha ao gerar JSON"))

		await renderBackupSettingsCard(backupService)

		const exportButton = screen.getByRole("button", { name: "Exportar backup" })
		await fireEvent.press(exportButton)

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Falha ao gerar JSON")
			expect(exportButton.props.accessibilityState?.disabled).toBe(false)
		})
		expect(toast.success).not.toHaveBeenCalled()
	})

	it("picks file first and does not open confirmation dialog when picker is canceled", async () => {
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: true,
			assets: null,
		})
		const { backupService, invalidateQueriesSpy } = await renderBackupSettingsCard()

		await fireEvent.press(screen.getByRole("button", { name: "Importar backup" }))

		await waitFor(() => {
			expect(DocumentPicker.getDocumentAsync).toHaveBeenCalledTimes(1)
		})
		expect(screen.queryByText("Importar backup?")).toBeNull()
		expect(backupService.importJson).not.toHaveBeenCalled()
		expect(invalidateQueriesSpy).not.toHaveBeenCalled()
		expect(toast.success).not.toHaveBeenCalled()
		expect(toast.error).not.toHaveBeenCalled()
	})

	it("opens confirmation dialog after picking file and cancels without importing", async () => {
		const pickedUri = "file:///cache/meu-backup.json"
		await new File(pickedUri).write('{"format":"cash-fluence-backup","version":1}')
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [{ name: "meu-backup.json", uri: pickedUri, lastModified: 1700000000000 }],
		})

		const { backupService, invalidateQueriesSpy } = await renderBackupSettingsCard()

		await fireEvent.press(screen.getByRole("button", { name: "Importar backup" }))

		await waitFor(() => {
			expect(screen.getByText("Importar backup?")).toBeTruthy()
		})
		expect(screen.getByText(/meu-backup\.json/)).toBeTruthy()
		expect(backupService.importJson).not.toHaveBeenCalled()

		await fireEvent.press(screen.getByRole("button", { name: "Cancelar" }))

		await waitFor(() => {
			expect(screen.queryByText("Importar backup?")).toBeNull()
		})
		expect(backupService.importJson).not.toHaveBeenCalled()
		expect(invalidateQueriesSpy).not.toHaveBeenCalled()
	})

	it("imports picked backup on confirmation, invalidates queries and shows success toast", async () => {
		const pickedUri = "file:///cache/meu-backup.json"
		const rawJson = '{"format":"cash-fluence-backup","version":1}'
		await new File(pickedUri).write(rawJson)
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [{ name: "meu-backup.json", uri: pickedUri, lastModified: 1700000000000 }],
		})

		const backupService = createMockBackupService()
		let resolveImport!: (value: BackupImportSummary) => void
		backupService.importJson.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolveImport = resolve
				})
		)

		const { invalidateQueriesSpy } = await renderBackupSettingsCard(backupService)

		await fireEvent.press(screen.getByRole("button", { name: "Importar backup" }))

		await waitFor(() => {
			expect(screen.getByText("Importar backup?")).toBeTruthy()
		})

		const importButtons = screen.getAllByRole("button", { name: "Importar backup" })
		const confirmButton = importButtons[importButtons.length - 1]
		await fireEvent.press(confirmButton)

		await waitFor(() => {
			expect(backupService.importJson).toHaveBeenCalledWith(rawJson)
			expect(confirmButton.props.accessibilityState?.disabled).toBe(true)
		})

		resolveImport({
			categories: 1,
			transactions: 2,
			transactionCategories: 2,
			plannings: 0,
			recurrences: 0,
			recurrenceCategories: 0,
		})

		await waitFor(() => {
			expect(invalidateQueriesSpy).toHaveBeenCalledTimes(1)
			expect(toast.success).toHaveBeenCalledWith("Backup importado com sucesso")
			expect(screen.queryByText("Importar backup?")).toBeNull()
		})
	})

	it("shows error toast, skips query invalidation and resets processing state when import fails", async () => {
		const pickedUri = "file:///cache/invalido.json"
		await new File(pickedUri).write("{bad json")
		jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({
			canceled: false,
			assets: [{ name: "invalido.json", uri: pickedUri, lastModified: 1700000000000 }],
		})

		const backupService = createMockBackupService()
		backupService.importJson.mockRejectedValueOnce(new Error("Arquivo de backup inválido: JSON malformado."))

		const { invalidateQueriesSpy } = await renderBackupSettingsCard(backupService)

		await fireEvent.press(screen.getByRole("button", { name: "Importar backup" }))

		await waitFor(() => {
			expect(screen.getByText("Importar backup?")).toBeTruthy()
		})

		const importButtons = screen.getAllByRole("button", { name: "Importar backup" })
		await fireEvent.press(importButtons[importButtons.length - 1])

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Arquivo de backup inválido: JSON malformado.")
			expect(screen.queryByText("Importar backup?")).toBeNull()
		})
		expect(invalidateQueriesSpy).not.toHaveBeenCalled()
		expect(toast.success).not.toHaveBeenCalled()

		const mainImportButton = screen.getByRole("button", { name: "Importar backup" })
		expect(mainImportButton.props.accessibilityState?.disabled).toBe(false)
	})
})
