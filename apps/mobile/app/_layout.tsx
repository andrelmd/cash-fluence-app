import { CoreServicesProvider, PeriodFilterProvider, SyncProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import relativeTime from "dayjs/plugin/relativeTime"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { Toaster } from "sonner-native"
import { ThemeProvider, useTheme } from "../src/contexts/theme.context"
import { TransactionModalProvider } from "../src/contexts/transaction-modal.context"
import { DatabaseGate } from "../src/database/components/database-gate.component"
import { RecurrenceLifecycle } from "../src/recurrences/components/recurrence-lifecycle.component"
import { coreServices } from "../src/services/core-services-impl"
import { SyncLifecycle } from "../src/sync/components/sync-lifecycle.component"
import { mobileSyncCoordinator } from "../src/sync/services/sync-coordinator-impl"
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

const RootContent = () => {
	const { resolvedTheme } = useTheme()
	const isDark = resolvedTheme === "dark"

	return (
		<>
			<StatusBar style={isDark ? "light" : "dark"} />
			<CoreServicesProvider services={coreServices}>
				<DatabaseGate>
					<QueryClientProvider client={queryClient}>
						<SyncProvider coordinator={mobileSyncCoordinator}>
							<PeriodFilterProvider>
								<RecurrenceLifecycle />
								<SyncLifecycle />
								<TransactionModalProvider>
									<Stack
										screenOptions={{
											headerStyle: {
												backgroundColor: isDark ? "#0a0a0a" : "#ffffff",
											},
											headerTintColor: isDark ? "#fafafa" : "#0a0a0a",
										}}
									>
										<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
										<Stack.Screen
											name="settings"
											options={{ headerShown: true, title: "Configurações" }}
										/>
									</Stack>
									<Toaster />
								</TransactionModalProvider>
							</PeriodFilterProvider>
						</SyncProvider>
					</QueryClientProvider>
				</DatabaseGate>
			</CoreServicesProvider>
		</>
	)
}

export default function RootLayout() {
	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<SafeAreaProvider>
				<ThemeProvider>
					<RootContent />
				</ThemeProvider>
			</SafeAreaProvider>
		</GestureHandlerRootView>
	)
}
