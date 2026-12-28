import { BackupImportSummary, BackupService, CoreServices } from "@cash-fluence/core"
import { CoreServicesProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import * as Linking from "expo-linking"
import Storage from "expo-sqlite/kv-store"
import * as Sharing from "expo-sharing"
import { toast } from "sonner-native"
import { ThemeProvider } from "../../contexts/theme.context"
import { SettingsPage } from "./settings.page"

const createMockBackupService = () =>
	({
		exportJson: jest.fn(async () => '{"format":"cash-fluence-backup","version":1}'),
		importJson: jest.fn(
			async (): Promise<BackupImportSummary> => ({
				categories: 0,
				transactions: 0,
				transactionCategories: 0,
				plannings: 0,
				recurrences: 0,
				recurrenceCategories: 0,
			})
		),
	}) as unknown as BackupService & {
		exportJson: jest.Mock<Promise<string>, []>
	}

const renderSettingsPage = async () => {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
	})
	const backupService = createMockBackupService()
	const coreServices = { backupService } as unknown as CoreServices

	await render(
		<ThemeProvider>
			<CoreServicesProvider services={coreServices}>
				<QueryClientProvider client={queryClient}>
					<SettingsPage />
				</QueryClientProvider>
			</CoreServicesProvider>
		</ThemeProvider>
	)

	return { backupService }
}

jest.setTimeout(15000)

describe("SettingsPage", () => {
	beforeEach(() => {
		jest.clearAllMocks()
	})

	it("renders theme, backup and app version settings cards", async () => {
		await renderSettingsPage()

		expect(screen.getByText("Aparência")).toBeTruthy()
		expect(screen.getByText("Backup em JSON")).toBeTruthy()
		expect(screen.getByText("Versão do aplicativo")).toBeTruthy()
		expect(screen.getByText("v0.7.1 (build 7001)")).toBeTruthy()
	})

	it("supports changing theme, exporting backup and opening GitHub releases from SettingsPage", async () => {
		await renderSettingsPage()

		await fireEvent.press(screen.getByRole("button", { name: "Escuro" }))
		await waitFor(() => {
			expect(Storage.setItemAsync).toHaveBeenCalledWith("cash-fluence-theme", "dark")
		})

		await fireEvent.press(screen.getByRole("button", { name: "Exportar backup" }))
		await waitFor(() => {
			expect(Sharing.shareAsync).toHaveBeenCalledTimes(1)
			expect(toast.success).toHaveBeenCalledWith("Backup exportado com sucesso")
		})

		await fireEvent.press(screen.getByRole("button", { name: "Verificar atualizações no GitHub" }))
		expect(Linking.openURL).toHaveBeenCalledWith("https://github.com/andrelmd/cash-fluence-app/releases")
	})
})
