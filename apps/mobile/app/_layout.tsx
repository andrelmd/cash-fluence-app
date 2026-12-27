import { CoreServicesProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import relativeTime from "dayjs/plugin/relativeTime"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { DatabaseGate } from "../src/database/components/database-gate.component"
import { RecurrenceLifecycle } from "../src/recurrences/components/recurrence-lifecycle.component"
import { coreServices } from "../src/services/core-services-impl"
import "../global.css"

dayjs.locale("pt-br")
dayjs.extend(relativeTime)

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			staleTime: 60_000,
		},
	},
})

export default function RootLayout() {
	return (
		<CoreServicesProvider services={coreServices}>
			<StatusBar style="auto" />
			<DatabaseGate>
				<QueryClientProvider client={queryClient}>
					<RecurrenceLifecycle />
					<Stack screenOptions={{ headerShown: false }} />
				</QueryClientProvider>
			</DatabaseGate>
		</CoreServicesProvider>
	)
}
