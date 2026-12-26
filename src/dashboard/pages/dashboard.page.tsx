import { DateFilter } from "../../components/ui/date-filter.component"
import { useDashboardData } from "../../hooks/use-dashboard-data.hook"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { BalanceCard } from "../components/balance-card.component"
import { BalanceChart } from "../components/balance-chart.component"
import { CategoryExpenseCard } from "../components/category-expense-card.component"
import { ExpenseByCategoryChart } from "../components/expense-by-category-chart.component"
import { PendingTransactionsTable } from "../components/pending-transactions-table.component"

export const Dashboard = () => {
	const { date, transactions, isLoading, balanceChartData, projectedVsRealizedData, expenseByCategoryData } =
		useDashboardData()

	return (
		<>
			<div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
				<DateFilter />
				<div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
					<div className="flex flex-row w-full justify-between gap-4">
						<BalanceCard
							type={TransactionType.INCOME}
							date={date}
							transactions={transactions}
							isLoading={isLoading}
						/>
						<BalanceCard
							type={TransactionType.EXPENSE}
							date={date}
							transactions={transactions}
							isLoading={isLoading}
						/>
						<BalanceCard date={date} transactions={transactions} isLoading={isLoading} />
					</div>
					<div className="flex flex-1 w-full">
						<BalanceChart data={balanceChartData} date={date} isLoading={isLoading} />
					</div>
					<div className="grid grid-cols-1 xs:flex lg:grid-cols-2 gap-4 w-full">
						<PendingTransactionsTable />
						<CategoryExpenseCard data={projectedVsRealizedData} date={date} isLoading={isLoading} />
					</div>
					<ExpenseByCategoryChart data={expenseByCategoryData} date={date} isLoading={isLoading} />
				</div>
			</div>
		</>
	)
}
