import { Dayjs } from "dayjs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { IProjectedVsRealizedData } from "../../helpers/projected-vs-realized-calculation.helper"
import { useDelayedLoading } from "../../hooks/use-delayed-loading.hook"
import { CategoryExpenseProgress } from "./category-expense-progress.component"

interface ICategoryExpenseCardProps {
	data: IProjectedVsRealizedData[]
	date: Dayjs
	isLoading?: boolean
}

export const CategoryExpenseCard = ({ data, date, isLoading = false }: ICategoryExpenseCardProps) => {
	const showDelayedSkeleton = useDelayedLoading(isLoading, 500)

	if (showDelayedSkeleton) {
		return <Skeleton className="h-[368px] w-full" />
	}

	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle>Limites de consumo</CardTitle>
				<CardDescription>{date.format("MMMM YYYY")}</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col h-[250px] overflow-auto gap-1">
				{data
					.sort((a, b) => a.category.localeCompare(b.category))
					.map((item, index) => (
						<CategoryExpenseProgress key={index} {...item} />
					))}
			</CardContent>
		</Card>
	)
}
