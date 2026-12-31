import { CoreServicesProvider, SyncProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import { AppLayout } from "./components/layouts/app-layout/app-layout.component"
import { UpdateChecker } from "./components/update-checker.component"
import { UpdaterProvider } from "./contexts/updater.context"
import { DatabaseGate } from "./database/components/database-gate.component"
import "./index.css"
import { RecurrenceProcessor } from "./recurrences/components/recurrence-processor.component"
import { coreServices } from "./services/core-services-impl"
import { desktopSyncCoordinator } from "./sync/services/sync-coordinator-impl"
import("dayjs/locale/pt-br")

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			staleTime: 60_000,
		},
	},
})

function App() {
	dayjs.locale("pt-br")
	dayjs.extend(relativeTime)

	return (
		<CoreServicesProvider services={coreServices}>
			<UpdaterProvider>
				<DatabaseGate>
					<RecurrenceProcessor />
					<QueryClientProvider client={queryClient}>
						<SyncProvider coordinator={desktopSyncCoordinator}>
							<AppLayout />
							<UpdateChecker />
						</SyncProvider>
					</QueryClientProvider>
				</DatabaseGate>
			</UpdaterProvider>
		</CoreServicesProvider>
	)
}

export default App
