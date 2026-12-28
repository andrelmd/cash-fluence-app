import { useMemo } from "react"
import { Category } from "../../categories/entities/category.model"
import { calculateBalanceSummary } from "../../helpers/balance-summary-calculation.helper"
import { calculateCategoryExpenses } from "../../helpers/category-expense-calculation.helper"
import { calculateBalanceSeries, calculateResultSeries } from "../../helpers/daily-series-calculation.helper"
import { Planning } from "../../plannings/entities/planning.model"
import { TransactionFilterType } from "../../transactions/constants/transaction-filter-type.constants"
import { Transaction } from "../../transactions/entities/transaction.model"
import { usePeriodFilterContext } from "../contexts/period-filter.context"
import { useFetchCategories } from "./use-fetch-categories.hook"
import { useFetchOpeningBalance } from "./use-fetch-opening-balance.hook"
import { useFetchPlanningsByPeriod } from "./use-fetch-plannings-by-period.hook"
import { useFetchTransactions } from "./use-fetch-transactions.hook"
import { useFetchUnpaidTransactions } from "./use-fetch-unpaid-transactions.hook"

const EMPTY_TRANSACTIONS: Transaction[] = []
const EMPTY_CATEGORIES: Category[] = []
const EMPTY_PLANNINGS: Planning[] = []

export const useDashboardData = () => {
	const { month, year, date, startDate, endDate } = usePeriodFilterContext()

	const obligationsQuery = useFetchTransactions({
		startDate,
		endDate,
		filterType: TransactionFilterType.DUE_DATE,
	})
	const paidInMonthQuery = useFetchTransactions({
		startDate,
		endDate,
		filterType: TransactionFilterType.PAYMENT_DATE,
	})
	const unpaidQuery = useFetchUnpaidTransactions(endDate)
	const openingBalanceQuery = useFetchOpeningBalance(startDate)
	const categoriesQuery = useFetchCategories()
	const planningsQuery = useFetchPlanningsByPeriod({ month, year })

	const isLoading =
		obligationsQuery.isLoading ||
		paidInMonthQuery.isLoading ||
		unpaidQuery.isLoading ||
		openingBalanceQuery.isLoading ||
		categoriesQuery.isLoading ||
		planningsQuery.isLoading

	const obligations = obligationsQuery.data ?? EMPTY_TRANSACTIONS
	const paidInMonth = paidInMonthQuery.data ?? EMPTY_TRANSACTIONS
	const unpaidUntilEnd = unpaidQuery.data ?? EMPTY_TRANSACTIONS
	const categories = categoriesQuery.data ?? EMPTY_CATEGORIES
	const plannings = planningsQuery.data ?? EMPTY_PLANNINGS
	const openingBalance = openingBalanceQuery.data ?? 0

	const summary = useMemo(() => calculateBalanceSummary(obligations), [obligations])
	const resultSeries = useMemo(() => calculateResultSeries(date, obligations), [date, obligations])
	const balanceSeries = useMemo(
		() =>
			calculateBalanceSeries({
				month: date,
				openingBalance,
				obligations,
				paidInMonth,
				unpaidUntilEnd,
			}),
		[date, openingBalance, obligations, paidInMonth, unpaidUntilEnd]
	)
	const categoryExpenses = useMemo(
		() => calculateCategoryExpenses(obligations, categories, plannings),
		[obligations, categories, plannings]
	)

	return {
		date,
		startDate,
		endDate,
		openingBalance,
		summary,
		categories,
		pendingTransactions: unpaidQuery.data ?? [],
		isLoading,
		resultSeries,
		balanceSeries,
		categoryExpenses,
	}
}
