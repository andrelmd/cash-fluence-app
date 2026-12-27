import { DateFilter } from "../../components/ui/date-filter.component"
import { useDashboardData } from "../../hooks/use-dashboard-data.hook"
import { BalanceCard } from "../components/balance-card.component"
import { BalanceChart } from "../components/balance-chart.component"
import { CategoryExpenseCard } from "../components/category-expense-card.component"
import { PendingTransactionsTable } from "../components/pending-transactions-table.component"

export const Dashboard = () => {
	const {
		date,
		summary,
		isLoading,
		balanceSeries,
		resultSeries,
		openingBalance,
		categoryExpenses,
		pendingTransactions,
		categories,
	} = useDashboardData()

	return (
		<div className="flex flex-1 flex-col gap-4 overflow-auto p-4">
			<DateFilter />
			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				<BalanceCard title="Entradas" tone="income" date={date} values={summary.income} isLoading={isLoading} />
				<BalanceCard title="Saídas" tone="expense" date={date} values={summary.expense} isLoading={isLoading} />
				<BalanceCard
					title="Saldo do mês"
					tone="balance"
					date={date}
					values={summary.balance}
					isLoading={isLoading}
				/>
			</div>
			<BalanceChart
				date={date}
				balanceSeries={balanceSeries}
				resultSeries={resultSeries}
				openingBalance={openingBalance}
				isLoading={isLoading}
			/>
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<PendingTransactionsTable
					transactions={pendingTransactions}
					categories={categories}
					date={date}
					isLoading={isLoading}
				/>
				<CategoryExpenseCard data={categoryExpenses} date={date} isLoading={isLoading} />
			</div>
		</div>
	)
}
