import { calculatePersonSummary, formatCurrency, type Transaction } from "@cash-fluence/core"
import { Users } from "lucide-react-native"
import { useMemo } from "react"
import { Text, View } from "react-native"
import { Badge } from "../../components/ui/badge.component"
import { Card } from "../../components/ui/card.component"
import { useTheme } from "../../contexts/theme.context"

export interface PersonSummaryCardProps {
	transactions: Transaction[] | undefined
}

export const PersonSummaryCard = ({ transactions }: PersonSummaryCardProps) => {
	const { resolvedTheme } = useTheme()
	const summary = useMemo(() => calculatePersonSummary(transactions), [transactions])

	if (!summary.hasAssignedPeople) return null

	const mutedIconColor = resolvedTheme === "dark" ? "#a1a1aa" : "#71717a"

	return (
		<Card>
			<View className="gap-2.5">
				<View className="flex-row items-center justify-between gap-2">
					<View className="flex-row items-center gap-1.5">
						<Users size={15} color={mutedIconColor} />
						<Text className="text-sm font-semibold text-card-foreground">Resumo por pessoa</Text>
					</View>
					{summary.fairSharePerPerson !== null ? (
						<Text className="text-xs text-muted-foreground">
							Divisão: {formatCurrency(summary.fairSharePerPerson)}/pessoa
						</Text>
					) : null}
				</View>

				<View className="gap-1.5">
					{summary.items.map((item) => (
						<View
							key={item.key}
							className="flex-row items-center justify-between rounded-md border border-border px-3 py-2"
						>
							<View className="flex-1">
								<Text className="text-sm font-medium text-card-foreground">{item.name}</Text>
								<Text className="text-xs text-muted-foreground">
									Saídas: {formatCurrency(item.expense)}
									{item.income > 0 ? ` • Entradas: ${formatCurrency(item.income)}` : ""}
								</Text>
							</View>
							{item.splitDifference !== null && Math.abs(item.splitDifference) >= 0.01 ? (
								<Badge variant={item.splitDifference > 0 ? "secondary" : "outline"}>
									{item.splitDifference > 0
										? `+${formatCurrency(item.splitDifference)}`
										: formatCurrency(item.splitDifference)}
								</Badge>
							) : null}
						</View>
					))}
				</View>
			</View>
		</Card>
	)
}
