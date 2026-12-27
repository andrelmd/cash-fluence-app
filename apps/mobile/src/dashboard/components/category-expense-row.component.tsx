import { formatCurrency, type CategoryExpenseSummary } from "@cash-fluence/core"
import { Text, View } from "react-native"
import { Badge } from "../../components/ui/badge.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { ProgressBar, type ProgressBarTone } from "../../components/ui/progress-bar.component"

export interface CategoryExpenseRowProps {
	item: CategoryExpenseSummary
}

const getProgressTone = (percentage: number | null): ProgressBarTone => {
	if (percentage !== null && percentage > 100) return "destructive"
	if (percentage !== null && percentage >= 80) return "warning"
	return "default"
}

export const CategoryExpenseRow = ({ item }: CategoryExpenseRowProps) => {
	const hasPlannedLimit = item.planned !== null && item.planned > 0
	const budgetLabel = item.plannedSource === "planning" ? "Planejado no mês" : "Limite da categoria"

	return (
		<View className="gap-2">
			<View className="flex-row items-center justify-between gap-3">
				<View className="flex-1 flex-row items-center gap-2">
					<ColorCircle color={item.color} size="xs" />
					<Text className="flex-1 text-sm font-medium text-foreground" numberOfLines={1}>
						{item.name}
					</Text>
				</View>
				<Text className="text-sm font-semibold text-foreground">{formatCurrency(item.projected)}</Text>
			</View>

			{hasPlannedLimit && (
				<>
					<ProgressBar
						value={Math.min(item.percentage ?? 0, 100)}
						tone={getProgressTone(item.percentage)}
						accessibilityLabel={`${item.name}: ${item.percentage?.toFixed(0) ?? 0}% do limite`}
					/>
					<View className="flex-row items-center justify-between gap-2">
						<Text className="text-xs text-muted-foreground">
							{budgetLabel}: {formatCurrency(item.planned)}
						</Text>
						{item.exceededAmount > 0 ? (
							<Text className="text-xs font-medium text-destructive">
								Excedeu {formatCurrency(item.exceededAmount)}
							</Text>
						) : (
							<Text className="text-xs text-muted-foreground">
								{item.percentage?.toFixed(0)}% utilizado
							</Text>
						)}
					</View>
				</>
			)}

			<View className="flex-row flex-wrap items-center gap-2">
				<Text className="text-xs text-muted-foreground">Pago: {formatCurrency(item.realized)}</Text>
				{item.planned === null && <Badge variant="secondary">Sem limite</Badge>}
			</View>
		</View>
	)
}
