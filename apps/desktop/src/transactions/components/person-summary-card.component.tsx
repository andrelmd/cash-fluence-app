import { calculatePersonSummary, formatCurrency, Transaction } from "@cash-fluence/core"
import { Users } from "lucide-react"
import { useMemo } from "react"
import { Badge } from "../../components/ui/badge.component"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card.component"

export interface PersonSummaryCardProps {
	transactions: Transaction[] | undefined
}

export const PersonSummaryCard = ({ transactions }: PersonSummaryCardProps) => {
	const summary = useMemo(() => calculatePersonSummary(transactions), [transactions])

	if (!summary.hasAssignedPeople) return null

	return (
		<Card>
			<CardHeader className="pb-2 pt-3 px-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<CardTitle className="flex items-center gap-2 text-sm font-semibold">
						<Users className="h-4 w-4 text-muted-foreground" />
						Resumo por pessoa
					</CardTitle>
					{summary.fairSharePerPerson !== null && (
						<span className="text-xs text-muted-foreground">
							Divisão igual ({summary.assignedPeopleCount} pessoas):{" "}
							<strong className="text-foreground">{formatCurrency(summary.fairSharePerPerson)}</strong>{" "}
							cada
						</span>
					)}
				</div>
			</CardHeader>
			<CardContent className="px-4 pb-3 pt-1">
				<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
					{summary.items.map((item) => (
						<div key={item.key} className="flex items-center justify-between rounded-md border px-3 py-2">
							<div className="flex flex-col">
								<span className="text-sm font-medium">{item.name}</span>
								<span className="text-xs text-muted-foreground">
									Saídas: {formatCurrency(item.expense)}
									{item.income > 0 ? ` • Entradas: ${formatCurrency(item.income)}` : ""}
								</span>
							</div>
							{item.splitDifference !== null && Math.abs(item.splitDifference) >= 0.01 && (
								<Badge
									variant={item.splitDifference > 0 ? "secondary" : "outline"}
									className={
										item.splitDifference > 0
											? "text-emerald-600 dark:text-emerald-400"
											: "text-amber-600 dark:text-amber-400"
									}
								>
									{item.splitDifference > 0
										? `+${formatCurrency(item.splitDifference)}`
										: formatCurrency(item.splitDifference)}
								</Badge>
							)}
						</div>
					))}
				</div>
			</CardContent>
		</Card>
	)
}
