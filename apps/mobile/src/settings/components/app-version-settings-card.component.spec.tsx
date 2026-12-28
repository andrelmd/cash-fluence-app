import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import * as Application from "expo-application"
import * as Linking from "expo-linking"
import { toast } from "sonner-native"
import { ThemeProvider } from "../../contexts/theme.context"
import { AppVersionSettingsCard } from "./app-version-settings-card.component"

let mockExpoConfig: { version?: string } | null = null

jest.mock("expo-constants", () => ({
	__esModule: true,
	default: {
		get expoConfig() {
			return mockExpoConfig
		},
	},
}))

const renderAppVersionSettingsCard = () =>
	render(
		<ThemeProvider>
			<AppVersionSettingsCard />
		</ThemeProvider>
	)

describe("AppVersionSettingsCard", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockExpoConfig = null
	})

	it("renders native application version and build number", async () => {
		await renderAppVersionSettingsCard()

		expect(screen.getByText("Versão do aplicativo")).toBeTruthy()
		expect(screen.getByText("v0.7.1 (build 7001)")).toBeTruthy()
	})

	it("falls back to Constants.expoConfig.version and omits build number when native values are null", async () => {
		const versionSpy = jest.replaceProperty(Application, "nativeApplicationVersion", null)
		const buildSpy = jest.replaceProperty(Application, "nativeBuildVersion", null)
		mockExpoConfig = { version: "0.8.0" }

		try {
			await renderAppVersionSettingsCard()
			expect(screen.getByText("v0.8.0")).toBeTruthy()
		} finally {
			versionSpy.restore()
			buildSpy.restore()
		}
	})

	it("falls back to v0.0.0 when both native version and expoConfig version are unavailable", async () => {
		const versionSpy = jest.replaceProperty(Application, "nativeApplicationVersion", null)
		const buildSpy = jest.replaceProperty(Application, "nativeBuildVersion", null)
		mockExpoConfig = null

		try {
			await renderAppVersionSettingsCard()
			expect(screen.getByText("v0.0.0")).toBeTruthy()
		} finally {
			versionSpy.restore()
			buildSpy.restore()
		}
	})

	it("opens GitHub releases URL when clicking Verificar atualizações no GitHub", async () => {
		await renderAppVersionSettingsCard()

		await fireEvent.press(screen.getByRole("button", { name: "Verificar atualizações no GitHub" }))

		expect(Linking.openURL).toHaveBeenCalledWith("https://github.com/andrelmd/cash-fluence-app/releases")
	})

	it("shows error toast when opening GitHub releases URL fails", async () => {
		jest.mocked(Linking.openURL).mockRejectedValueOnce(new Error("Sem navegador disponível"))
		await renderAppVersionSettingsCard()

		await fireEvent.press(screen.getByRole("button", { name: "Verificar atualizações no GitHub" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Sem navegador disponível")
		})
	})
})
