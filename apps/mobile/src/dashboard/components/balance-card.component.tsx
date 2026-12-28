import { formatCurrency, type BalanceValues } from "@cash-fluence/core"
import { useDelayedLoading } from "@cash-fluence/core/react"
import { type Dayjs } from "dayjs"
import { Text } from "react-native"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"

export type BalanceCardTone = "income" | "expense" | "balance"

export interface BalanceCardProps {
	title: string
	tone: BalanceCardTone
	date: Dayjs
	values: BalanceValues
	isLoading?: boolean
}

const getValueColorClass = (tone: BalanceCardTone, paid: number): string => {
	if (tone === "balance" && paid < 0) return "text-destructive"
	if (tone === "income") return "text-emerald-600 dark:text-emerald-400"
	if (tone === "expense") return "text-red-600 dark:text-red-400"
	return "text-blue-600 dark:text-blue-400"
}

export const BalanceCard = ({ title, tone, date, values, isLoading = false }: BalanceCardProps) => {
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	if (showDelayedSkeleton) {
		return <Skeleton testID="balance-card-skeleton" className="h-[132px] w-full rounded-xl" />
	}

	const valueColorClass = getValueColorClass(tone, values.paid)

	return (
		<Card>
			<CardHeader className="mb-2">
				<CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
				<CardDescription>
					<Text className="capitalize">{date.format("MMMM YYYY")}</Text> · Vencimentos do mês
				</CardDescription>
			</CardHeader>
			<CardContent className="gap-1">
				<Text className="text-xs text-muted-foreground">Pago</Text>
				<Text className={`text-2xl font-bold ${valueColorClass}`}>{formatCurrency(values.paid)}</Text>
				<Text className="text-xs text-muted-foreground">Previsto: {formatCurrency(values.projected)}</Text>
			</CardContent>
		</Card>
	)
}
