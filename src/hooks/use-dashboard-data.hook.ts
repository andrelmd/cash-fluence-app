import { useMemo } from "react"
import { usePeriodFilterContext } from "../contexts/period-filter.context"
import { calculateDailyBalance } from "../helpers/balance-chart-calculation.helper"
import { calculateExpenseRealizedByCategory } from "../helpers/expenses-by-category-calculation.helper"
import { calculateProjectedVsRealized } from "../helpers/projected-vs-realized-calculation.helper"
import { useFetchCategories } from "./use-fetch-categories.hook"
import { useFetchPlanningsByPeriod } from "./use-fetch-plannings-by-period.hook"
import { useFetchTransactions } from "./use-fetch-transactions.hook"

export const useDashboardData = () => {
	const { month, year, date, startDate, endDate } = usePeriodFilterContext()

	const { data: transactions, isLoading: isTransactionsLoading } = useFetchTransactions({ endDate, startDate })
	const { data: categories, isLoading: isCategoriesLoading } = useFetchCategories()
	const { data: plannings, isLoading: isPlanningsLoading } = useFetchPlanningsByPeriod({ month, year })

	const isLoading = isTransactionsLoading || isCategoriesLoading || isPlanningsLoading

	const balanceChartData = useMemo(() => calculateDailyBalance(transactions || [], date), [transactions, date])

	const expenseByCategoryData = useMemo(
		() => calculateExpenseRealizedByCategory(transactions, categories),
		[transactions, categories]
	)
	const projectedVsRealizedData = useMemo(
		() => calculateProjectedVsRealized(transactions, categories, plannings),
		[transactions, categories, plannings]
	)

	return {
		date,
		startDate,
		endDate,
		transactions,
		categories,
		plannings,
		isLoading,
		balanceChartData,
		expenseByCategoryData,
		projectedVsRealizedData,
	}
}
