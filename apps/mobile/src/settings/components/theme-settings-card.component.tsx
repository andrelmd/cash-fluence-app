import { Moon, Smartphone, Sun } from "lucide-react-native"
import { Text, View } from "react-native"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Theme, useTheme } from "../../contexts/theme.context"

interface ThemeOption {
	value: Theme
	label: string
	Icon: typeof Sun
}

const THEME_OPTIONS: ThemeOption[] = [
	{ value: "light", label: "Claro", Icon: Sun },
	{ value: "dark", label: "Escuro", Icon: Moon },
	{ value: "system", label: "Sistema", Icon: Smartphone },
]

export const ThemeSettingsCard = () => {
	const { theme, resolvedTheme, setTheme } = useTheme()
	const isDark = resolvedTheme === "dark"

	return (
		<Card>
			<CardHeader>
				<CardTitle>Aparência</CardTitle>
				<CardDescription>Escolha o tema de exibição do aplicativo.</CardDescription>
			</CardHeader>
			<CardContent>
				<View className="flex-row gap-2">
					{THEME_OPTIONS.map(({ value, label, Icon }) => {
						const isSelected = theme === value
						const iconColor = isSelected ? (isDark ? "#171717" : "#fafafa") : isDark ? "#fafafa" : "#0a0a0a"

						return (
							<Button
								key={value}
								variant={isSelected ? "default" : "outline"}
								size="sm"
								className="flex-1"
								accessibilityLabel={label}
								accessibilityState={{ selected: isSelected }}
								onPress={() => void setTheme(value)}
							>
								<Icon size={16} color={iconColor} />
								<Text
									className={
										isSelected
											? "text-sm font-medium text-primary-foreground"
											: "text-sm font-medium text-foreground"
									}
								>
									{label}
								</Text>
							</Button>
						)
					})}
				</View>
			</CardContent>
		</Card>
	)
}
