import { Dayjs } from "dayjs"
import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { CategoryExpenseSummary } from "../../helpers/category-expense-calculation.helper"
import { useDelayedLoading } from "../../hooks/use-delayed-loading.hook"
import { CategoryExpenseRow } from "./category-expense-row.component"

interface CategoryExpenseCardProps {
	data: CategoryExpenseSummary[]
	date: Dayjs
	isLoading?: boolean
}

export const CategoryExpenseCard = ({ data, date, isLoading = false }: CategoryExpenseCardProps) => {
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const visibleData = useMemo(
		() => data.filter((item) => item.projected > 0 || item.realized > 0 || item.planned !== null),
		[data]
	)

	if (showDelayedSkeleton) {
		return <Skeleton className="h-[400px] w-full" />
	}

	return (
		<Card className="flex h-[400px] w-full flex-col">
			<CardHeader>
				<CardTitle>Gastos por categoria</CardTitle>
				<CardDescription>
					<span className="capitalize">{date.format("MMMM YYYY")}</span> · Previsto soma os lançamentos com
					vencimento no mês; pago mostra os já quitados. A barra usa o planejamento do mês ou o limite da
					categoria.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto">
				{visibleData.length === 0 ? (
					<div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
						Nenhuma despesa ou limite neste mês.
					</div>
				) : (
					visibleData.map((item) => <CategoryExpenseRow key={item.categoryId ?? item.name} item={item} />)
				)}
			</CardContent>
		</Card>
	)
}
