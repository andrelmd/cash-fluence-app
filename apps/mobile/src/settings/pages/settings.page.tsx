import { ScrollView } from "react-native"
import { AppVersionSettingsCard } from "../components/app-version-settings-card.component"
import { BackupSettingsCard } from "../components/backup-settings-card.component"
import { ThemeSettingsCard } from "../components/theme-settings-card.component"

export const SettingsPage = () => {
	return (
		<ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-4 pb-8">
			<ThemeSettingsCard />
			<BackupSettingsCard />
			<AppVersionSettingsCard />
		</ScrollView>
	)
}
