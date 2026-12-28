import { type CategoryExpenseSummary } from "@cash-fluence/core"
import { useDelayedLoading } from "@cash-fluence/core/react"
import { type Dayjs } from "dayjs"
import { useMemo } from "react"
import { Text, View } from "react-native"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { CategoryExpenseRow } from "./category-expense-row.component"

export interface CategoryExpenseCardProps {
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
		return <Skeleton testID="category-expense-card-skeleton" className="h-[260px] w-full rounded-xl" />
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Gastos por categoria</CardTitle>
				<CardDescription>
					<Text className="capitalize">{date.format("MMMM YYYY")}</Text> · Previsto soma os lançamentos com
					vencimento no mês; pago mostra os já quitados. A barra usa o planejamento do mês ou o limite da
					categoria.
				</CardDescription>
			</CardHeader>

			<CardContent className="gap-4">
				{visibleData.length === 0 ? (
					<View className="py-8 items-center justify-center">
						<Text className="text-sm text-muted-foreground">Nenhuma despesa ou limite neste mês.</Text>
					</View>
				) : (
					visibleData.map((item) => <CategoryExpenseRow key={item.categoryId ?? item.name} item={item} />)
				)}
			</CardContent>
		</Card>
	)
}
