import { formatCurrency } from "@/utils/format-currency.util"
import { cva } from "class-variance-authority"
import { Dayjs } from "dayjs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { BalanceValues } from "../../helpers/balance-summary-calculation.helper"
import { useDelayedLoading } from "../../hooks/use-delayed-loading.hook"

type BalanceCardTone = "income" | "expense" | "balance"

interface BalanceCardProps {
	title: string
	tone: BalanceCardTone
	date: Dayjs
	values: BalanceValues
	isLoading?: boolean
}

const valueVariants = cva("text-2xl font-bold tabular-nums", {
	variants: {
		tone: {
			income: "text-green-600 dark:text-green-400",
			expense: "text-red-600 dark:text-red-400",
			balance: "text-blue-600 dark:text-blue-400",
		},
		isNegative: {
			true: "text-red-600 dark:text-red-400",
			false: "",
		},
	},
})

export const BalanceCard = ({ title, tone, date, values, isLoading = false }: BalanceCardProps) => {
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	if (showDelayedSkeleton) {
		return <Skeleton className="h-[140px] flex-1" />
	}

	return (
		<Card className="flex-1 shadow-sm">
			<CardHeader>
				<CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
				<CardDescription>
					<span className="capitalize">{date.format("MMMM YYYY")}</span> · Vencimentos do mês
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="text-xs text-muted-foreground">Pago</div>
				<div className={valueVariants({ tone, isNegative: tone === "balance" && values.paid < 0 })}>
					{formatCurrency(values.paid)}
				</div>
				<p className="mt-1 text-xs text-muted-foreground tabular-nums">
					Previsto: {formatCurrency(values.projected)}
				</p>
			</CardContent>
		</Card>
	)
}
