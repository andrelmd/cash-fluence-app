import Storage from "expo-sqlite/kv-store"
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { Appearance, useColorScheme } from "react-native"

export type Theme = "light" | "dark" | "system"

export interface ThemeContextValue {
	theme: Theme
	resolvedTheme: "light" | "dark"
	setTheme: (theme: Theme) => Promise<void>
	isLoaded: boolean
}

const THEME_STORAGE_KEY = "cash-fluence-theme"

const isValidTheme = (value: string | null): value is Theme =>
	value === "light" || value === "dark" || value === "system"

const applyAppearanceColorScheme = (theme: Theme): void => {
	Appearance.setColorScheme(theme === "system" ? "unspecified" : theme)
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export interface ThemeProviderProps {
	children: ReactNode
}

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
	const systemColorScheme = useColorScheme()
	const [theme, setThemeState] = useState<Theme>("system")
	const [isLoaded, setIsLoaded] = useState(false)

	useEffect(() => {
		let isMounted = true

		const loadTheme = async () => {
			let initialTheme: Theme = "system"
			try {
				const storedTheme = await Storage.getItemAsync(THEME_STORAGE_KEY)
				if (isValidTheme(storedTheme)) {
					initialTheme = storedTheme
				}
			} catch {
				initialTheme = "system"
			}

			if (!isMounted) return

			setThemeState(initialTheme)
			applyAppearanceColorScheme(initialTheme)
			setIsLoaded(true)
		}

		void loadTheme()

		return () => {
			isMounted = false
		}
	}, [])

	const setTheme = useCallback(async (nextTheme: Theme) => {
		setThemeState(nextTheme)
		applyAppearanceColorScheme(nextTheme)
		await Storage.setItemAsync(THEME_STORAGE_KEY, nextTheme)
	}, [])

	const resolvedTheme: "light" | "dark" =
		theme === "system" ? (systemColorScheme === "dark" ? "dark" : "light") : theme

	const value = useMemo<ThemeContextValue>(
		() => ({
			theme,
			resolvedTheme,
			setTheme,
			isLoaded,
		}),
		[theme, resolvedTheme, setTheme, isLoaded]
	)

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = (): ThemeContextValue => {
	const context = useContext(ThemeContext)
	if (context === undefined) {
		throw new Error("useTheme must be used within a ThemeProvider")
	}
	return context
}
