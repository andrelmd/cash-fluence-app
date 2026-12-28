import { useRouter } from "expo-router"
import { Settings } from "lucide-react-native"
import { Pressable, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { DateFilter } from "../ui/date-filter.component"

export interface AppHeaderProps {
	title: string
	showDateFilter?: boolean
}

export const AppHeader = ({ title, showDateFilter = true }: AppHeaderProps) => {
	const router = useRouter()
	const insets = useSafeAreaInsets()

	return (
		<View
			className="border-b border-border bg-background px-4 pb-3"
			style={{ paddingTop: Math.max(insets.top, 12) }}
		>
			<View className="flex-row items-center justify-between gap-2">
				<Text className="text-lg font-semibold text-foreground">{title}</Text>

				<Pressable
					accessibilityRole="button"
					accessibilityLabel="Configurações"
					onPress={() => router.push("/settings")}
					className="h-9 w-9 items-center justify-center rounded-lg active:bg-secondary"
				>
					<Settings size={20} color="#737373" />
				</Pressable>
			</View>

			{showDateFilter ? (
				<View className="mt-2 items-center">
					<DateFilter />
				</View>
			) : null}
		</View>
	)
}
