import { formatCurrency } from "@/utils/format-currency.util"
import { Dayjs } from "dayjs"
import { Card, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { useDelayedLoading } from "../../hooks/use-delayed-loading.hook"

interface MonthOpeningBalanceCardProps {
	balance: number
	date: Dayjs
	isLoading?: boolean
}

export const MonthOpeningBalanceCard = ({ balance, date, isLoading = false }: MonthOpeningBalanceCardProps) => {
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	if (showDelayedSkeleton) {
		return <Skeleton className="h-[84px] w-full" />
	}

	return (
		<Card className="py-4 shadow-sm">
			<CardHeader>
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div className="flex flex-col gap-1">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Saldo inicial do mês
						</CardTitle>
						<CardDescription>
							<span className="capitalize">{date.format("MMMM YYYY")}</span> · Saldo acumulado dos
							lançamentos pagos até o mês anterior
						</CardDescription>
					</div>
					<div
						className={`text-xl font-semibold tabular-nums ${
							balance < 0 ? "text-red-600 dark:text-red-400" : ""
						}`}
					>
						{formatCurrency(balance)}
					</div>
				</div>
			</CardHeader>
		</Card>
	)
}
