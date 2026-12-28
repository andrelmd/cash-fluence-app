import { formatCurrency } from "@cash-fluence/core"
import { useDelayedLoading } from "@cash-fluence/core/react"
import { type Dayjs } from "dayjs"
import "dayjs/locale/pt-br"
import { Text, View } from "react-native"
import { Card, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"

export interface MonthOpeningBalanceCardProps {
	balance: number
	date: Dayjs
	isLoading?: boolean
}

export const MonthOpeningBalanceCard = ({ balance, date, isLoading = false }: MonthOpeningBalanceCardProps) => {
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	if (showDelayedSkeleton) {
		return <Skeleton className="h-20 w-full rounded-xl" />
	}

	return (
		<Card>
			<CardHeader className="mb-0">
				<View className="flex-row items-center justify-between gap-3">
					<View className="flex-1 gap-1">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Saldo inicial do mês
						</CardTitle>
						<CardDescription>
							<Text className="capitalize">{date.locale("pt-br").format("MMMM YYYY")}</Text>
							{" · Saldo acumulado dos lançamentos pagos até o mês anterior"}
						</CardDescription>
					</View>
					<Text
						className={[
							"text-lg font-semibold",
							balance < 0 ? "text-destructive" : "text-card-foreground",
						].join(" ")}
					>
						{formatCurrency(balance)}
					</Text>
				</View>
			</CardHeader>
		</Card>
	)
}
