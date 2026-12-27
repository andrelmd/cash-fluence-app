import { formatCurrency } from "@/utils/format-currency.util"
import { Badge } from "../../components/ui/badge.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { Progress } from "../../components/ui/progress.component"
import { CategoryExpenseSummary } from "../../helpers/category-expense-calculation.helper"

interface CategoryExpenseRowProps {
	item: CategoryExpenseSummary
}

const getProgressClassName = (percentage: number | null): string => {
	if (percentage !== null && percentage > 100) return "bg-destructive"
	if (percentage !== null && percentage >= 80) return "bg-amber-500"
	return "bg-primary"
}

export const CategoryExpenseRow = ({ item }: CategoryExpenseRowProps) => {
	const hasPlannedLimit = item.planned !== null && item.planned > 0
	const budgetLabel = item.plannedSource === "planning" ? "Planejado no mês" : "Limite da categoria"

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-start justify-between gap-3">
				<div className="flex min-w-0 items-center gap-2">
					<ColorCircle color={item.color} className="size-3 shrink-0" />
					<span className="truncate text-sm font-medium">{item.name}</span>
				</div>
				<span className="shrink-0 text-sm font-semibold tabular-nums">{formatCurrency(item.projected)}</span>
			</div>

			{hasPlannedLimit && (
				<>
					<Progress
						value={Math.min(item.percentage ?? 0, 100)}
						indicatorClassName={getProgressClassName(item.percentage)}
						aria-label={`${item.name}: ${item.percentage?.toFixed(0) ?? 0}% do limite`}
					/>
					<div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
						<span className="tabular-nums">
							{budgetLabel}: {formatCurrency(item.planned)}
						</span>
						{item.exceededAmount > 0 ? (
							<span className="font-medium text-destructive">
								Excedeu {formatCurrency(item.exceededAmount)}
							</span>
						) : (
							<span>{item.percentage?.toFixed(0)}% utilizado</span>
						)}
					</div>
				</>
			)}

			<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
				<span className="tabular-nums">Pago: {formatCurrency(item.realized)}</span>
				{item.planned === null && (
					<Badge variant="secondary" className="h-5 text-[10px] font-normal">
						Sem limite
					</Badge>
				)}
			</div>
		</div>
	)
}
