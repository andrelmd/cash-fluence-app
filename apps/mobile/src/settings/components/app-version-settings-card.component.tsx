import { getErrorMessage } from "@cash-fluence/core"
import * as Application from "expo-application"
import Constants from "expo-constants"
import * as Linking from "expo-linking"
import { ExternalLink } from "lucide-react-native"
import { Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { useTheme } from "../../contexts/theme.context"

const GITHUB_RELEASES_URL = "https://github.com/andrelmd/cash-fluence-app/releases"

export const AppVersionSettingsCard = () => {
	const { resolvedTheme } = useTheme()
	const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? "0.0.0"
	const buildVersion = Application.nativeBuildVersion
	const versionLabel = buildVersion ? `v${version} (build ${buildVersion})` : `v${version}`
	const iconColor = resolvedTheme === "dark" ? "#fafafa" : "#0a0a0a"

	const handleCheckUpdates = async () => {
		try {
			await Linking.openURL(GITHUB_RELEASES_URL)
		} catch (error) {
			toast.error(getErrorMessage(error) || "Não foi possível abrir o link de atualizações")
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Versão do aplicativo</CardTitle>
				<CardDescription>Informações sobre a versão instalada e atualizações disponíveis.</CardDescription>
			</CardHeader>
			<CardContent className="gap-4">
				<View className="flex-row items-center justify-between gap-4">
					<Text className="text-sm text-muted-foreground">Versão atual</Text>
					<Text className="text-sm font-medium text-foreground">{versionLabel}</Text>
				</View>
				<Button
					variant="outline"
					accessibilityLabel="Verificar atualizações no GitHub"
					onPress={() => void handleCheckUpdates()}
				>
					<ExternalLink size={16} color={iconColor} />
					<Text className="text-sm font-medium text-foreground">Verificar atualizações no GitHub</Text>
				</Button>
			</CardContent>
		</Card>
	)
}
