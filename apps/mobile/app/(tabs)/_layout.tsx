import { Tabs } from "expo-router"
import { ArrowLeftRight, FolderKanban, LayoutDashboard, RefreshCcw, Target } from "lucide-react-native"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { AppHeader } from "../../src/components/layouts/app-header.component"
import { QuickTransactionFab } from "../../src/components/layouts/quick-transaction-fab.component"
import { TransactionModalHost } from "../../src/components/layouts/transaction-modal-host.component"
import { useTheme } from "../../src/contexts/theme.context"

export default function TabsLayout() {
	const { resolvedTheme } = useTheme()
	const insets = useSafeAreaInsets()
	const isDark = resolvedTheme === "dark"

	return (
		<View className="flex-1 bg-background">
			<Tabs
				screenOptions={{
					tabBarActiveTintColor: isDark ? "#fafafa" : "#171717",
					tabBarInactiveTintColor: isDark ? "#a1a1a1" : "#737373",
					tabBarStyle: {
						backgroundColor: isDark ? "#0a0a0a" : "#ffffff",
						borderTopColor: isDark ? "#262626" : "#e5e5e5",
					},
				}}
			>
				<Tabs.Screen
					name="index"
					options={{
						title: "Dashboard",
						header: () => <AppHeader title="Dashboard" showDateFilter />,
						tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
					}}
				/>
				<Tabs.Screen
					name="transactions"
					options={{
						title: "Transações",
						header: () => <AppHeader title="Transações" showDateFilter />,
						tabBarIcon: ({ color, size }) => <ArrowLeftRight color={color} size={size} />,
					}}
				/>
				<Tabs.Screen
					name="categories"
					options={{
						title: "Categorias",
						header: () => <AppHeader title="Categorias" showDateFilter />,
						tabBarIcon: ({ color, size }) => <FolderKanban color={color} size={size} />,
					}}
				/>
				<Tabs.Screen
					name="plannings"
					options={{
						title: "Planejamentos",
						header: () => <AppHeader title="Planejamentos" showDateFilter />,
						tabBarIcon: ({ color, size }) => <Target color={color} size={size} />,
					}}
				/>
				<Tabs.Screen
					name="recurrences"
					options={{
						title: "Recorrências",
						header: () => <AppHeader title="Recorrências" showDateFilter={false} />,
						tabBarIcon: ({ color, size }) => <RefreshCcw color={color} size={size} />,
					}}
				/>
			</Tabs>

			<QuickTransactionFab bottomOffset={insets.bottom + 68} />
			<TransactionModalHost />
		</View>
	)
}
