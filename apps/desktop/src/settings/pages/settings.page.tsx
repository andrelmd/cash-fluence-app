import { SyncSettingsCard } from "../../sync/components/sync-settings-card.component"
import { AppVersionCard } from "../components/app-version-card.component"
import { DatabaseCard } from "../components/database-card.component"

export const Settings = () => {
	return (
		<div className="flex flex-1 flex-col gap-4 overflow-auto">
			<div className="flex w-full max-w-2xl flex-col gap-4">
				<SyncSettingsCard />
				<DatabaseCard />
				<AppVersionCard />
			</div>
		</div>
	)
}
