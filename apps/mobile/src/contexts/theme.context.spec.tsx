import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import Storage from "expo-sqlite/kv-store"
import * as ReactNative from "react-native"
import { ThemeProvider, useTheme } from "./theme.context"

const { Appearance, Pressable, Text } = ReactNative

const ThemeHarness = () => {
	const { theme, resolvedTheme, isLoaded, setTheme } = useTheme()

	return (
		<>
			<Text testID="theme-value">{theme}</Text>
			<Text testID="resolved-theme-value">{resolvedTheme}</Text>
			<Text testID="theme-loaded">{String(isLoaded)}</Text>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Definir claro"
				onPress={() => void setTheme("light")}
			>
				<Text>Claro</Text>
			</Pressable>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Definir escuro"
				onPress={() => void setTheme("dark")}
			>
				<Text>Escuro</Text>
			</Pressable>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Definir sistema"
				onPress={() => void setTheme("system")}
			>
				<Text>Sistema</Text>
			</Pressable>
		</>
	)
}

const InvalidConsumer = () => {
	useTheme()
	return null
}

describe("ThemeProvider", () => {
	beforeEach(() => {
		jest.clearAllMocks()
	})

	it("defaults to system theme when storage is empty and sets Appearance to unspecified", async () => {
		await render(
			<ThemeProvider>
				<ThemeHarness />
			</ThemeProvider>
		)

		await waitFor(() => expect(screen.getByTestId("theme-loaded").props.children).toBe("true"))
		expect(screen.getByTestId("theme-value").props.children).toBe("system")
		expect(screen.getByTestId("resolved-theme-value").props.children).toBe("light")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("unspecified")
	})

	it("restores persisted theme from kv-store on mount", async () => {
		await Storage.setItemAsync("cash-fluence-theme", "dark")

		await render(
			<ThemeProvider>
				<ThemeHarness />
			</ThemeProvider>
		)

		await waitFor(() => expect(screen.getByTestId("theme-loaded").props.children).toBe("true"))
		expect(screen.getByTestId("theme-value").props.children).toBe("dark")
		expect(screen.getByTestId("resolved-theme-value").props.children).toBe("dark")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("dark")
	})

	it("persists theme changes and updates Appearance color scheme", async () => {
		await render(
			<ThemeProvider>
				<ThemeHarness />
			</ThemeProvider>
		)

		await waitFor(() => expect(screen.getByTestId("theme-loaded").props.children).toBe("true"))

		await fireEvent.press(screen.getByRole("button", { name: "Definir escuro" }))
		expect(screen.getByTestId("theme-value").props.children).toBe("dark")
		expect(screen.getByTestId("resolved-theme-value").props.children).toBe("dark")
		expect(Storage.setItemAsync).toHaveBeenCalledWith("cash-fluence-theme", "dark")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("dark")

		await fireEvent.press(screen.getByRole("button", { name: "Definir claro" }))
		expect(screen.getByTestId("theme-value").props.children).toBe("light")
		expect(screen.getByTestId("resolved-theme-value").props.children).toBe("light")
		expect(Storage.setItemAsync).toHaveBeenCalledWith("cash-fluence-theme", "light")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("light")

		await fireEvent.press(screen.getByRole("button", { name: "Definir sistema" }))
		expect(screen.getByTestId("theme-value").props.children).toBe("system")
		expect(Storage.setItemAsync).toHaveBeenCalledWith("cash-fluence-theme", "system")
		expect(Appearance.setColorScheme).toHaveBeenCalledWith("unspecified")
	})

	it("resolves system theme using Appearance color scheme", async () => {
		const useColorSchemeSpy = jest.spyOn(ReactNative, "useColorScheme").mockReturnValue("dark")

		await render(
			<ThemeProvider>
				<ThemeHarness />
			</ThemeProvider>
		)

		await waitFor(() => expect(screen.getByTestId("theme-loaded").props.children).toBe("true"))
		expect(screen.getByTestId("resolved-theme-value").props.children).toBe("dark")

		await act(async () => {
			useColorSchemeSpy.mockRestore()
		})
	})

	it("throws when useTheme is called outside ThemeProvider", async () => {
		const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => undefined)
		await expect(render(<InvalidConsumer />)).rejects.toThrow("useTheme must be used within a ThemeProvider")
		consoleErrorSpy.mockRestore()
	})
})
