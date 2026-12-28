import { Plus } from "lucide-react-native"
import { Pressable, Text } from "react-native"
import { useTheme } from "../../contexts/theme.context"
import { useTransactionModal } from "../../contexts/transaction-modal.context"

export interface QuickTransactionFabProps {
	bottomOffset?: number
}

export const QuickTransactionFab = ({ bottomOffset = 72 }: QuickTransactionFabProps) => {
	const { openCreateTransaction } = useTransactionModal()
	const { resolvedTheme } = useTheme()

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel="Nova transação"
			onPress={openCreateTransaction}
			style={{ bottom: bottomOffset }}
			className="absolute right-4 z-20 flex-row items-center gap-2 rounded-full bg-primary px-4 py-3 shadow-lg active:opacity-90"
		>
			<Plus size={18} color={resolvedTheme === "dark" ? "#171717" : "#fafafa"} />
			<Text className="text-sm font-semibold text-primary-foreground">Nova transação</Text>
		</Pressable>
	)
}
