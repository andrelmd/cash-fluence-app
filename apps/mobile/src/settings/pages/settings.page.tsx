import { ScrollView } from "react-native"
import { SyncSettingsCard } from "../../sync/components/sync-settings-card.component"
import { AppVersionSettingsCard } from "../components/app-version-settings-card.component"
import { BackupSettingsCard } from "../components/backup-settings-card.component"
import { ThemeSettingsCard } from "../components/theme-settings-card.component"

export const SettingsPage = () => {
	return (
		<ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-4 pb-8">
			<SyncSettingsCard />
			<ThemeSettingsCard />
			<BackupSettingsCard />
			<AppVersionSettingsCard />
		</ScrollView>
	)
}
