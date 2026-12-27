import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import Storage from "expo-sqlite/kv-store"
import { Appearance } from "react-native"
import { ThemeProvider } from "../../contexts/theme.context"
import { ThemeSettingsCard } from "./theme-settings-card.component"

const renderThemeSettingsCard = () =>
	render(
		<ThemeProvider>
			<ThemeSettingsCard />
		</ThemeProvider>
	)

describe("ThemeSettingsCard", () => {
	beforeEach(() => {
		jest.clearAllMocks()
	})

	it("renders light, dark and system options and marks current theme as selected", async () => {
		await renderThemeSettingsCard()

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Sistema" }).props.accessibilityState?.selected).toBe(true)
		})

		expect(screen.getByText("Aparência")).toBeTruthy()
		expect(screen.getByRole("button", { name: "Claro" }).props.accessibilityState?.selected).toBe(false)
		expect(screen.getByRole("button", { name: "Escuro" }).props.accessibilityState?.selected).toBe(false)
	})

	it("updates theme via useTheme when selecting Claro, Escuro, or Sistema", async () => {
		await renderThemeSettingsCard()

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Sistema" }).props.accessibilityState?.selected).toBe(true)
		})

		await fireEvent.press(screen.getByRole("button", { name: "Escuro" }))

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Escuro" }).props.accessibilityState?.selected).toBe(true)
		})
		expect(Storage.setItemAsync).toHaveBeenCalledWith("cash-fluence-theme", "dark")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("dark")

		await fireEvent.press(screen.getByRole("button", { name: "Claro" }))

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Claro" }).props.accessibilityState?.selected).toBe(true)
		})
		expect(Storage.setItemAsync).toHaveBeenCalledWith("cash-fluence-theme", "light")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("light")

		await fireEvent.press(screen.getByRole("button", { name: "Sistema" }))

		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Sistema" }).props.accessibilityState?.selected).toBe(true)
		})
		expect(Storage.setItemAsync).toHaveBeenCalledWith("cash-fluence-theme", "system")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("unspecified")
	})
})
