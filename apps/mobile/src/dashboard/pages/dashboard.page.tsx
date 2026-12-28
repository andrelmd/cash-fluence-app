import { useDashboardData } from "@cash-fluence/core/react"
import { ScrollView, View } from "react-native"
import { BalanceCard } from "../components/balance-card.component"
import { BalanceChart } from "../components/balance-chart.component"
import { CategoryExpenseCard } from "../components/category-expense-card.component"
import { PendingTransactionsList } from "../components/pending-transactions-list.component"

export const DashboardPage = () => {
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
		<ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-4 pb-28">
			<View className="gap-3">
				<BalanceCard title="Entradas" tone="income" date={date} values={summary.income} isLoading={isLoading} />
				<BalanceCard title="Saídas" tone="expense" date={date} values={summary.expense} isLoading={isLoading} />
				<BalanceCard
					title="Saldo do mês"
					tone="balance"
					date={date}
					values={summary.balance}
					isLoading={isLoading}
				/>
			</View>

			<BalanceChart
				date={date}
				balanceSeries={balanceSeries}
				resultSeries={resultSeries}
				openingBalance={openingBalance}
				isLoading={isLoading}
			/>

			<PendingTransactionsList
				transactions={pendingTransactions}
				categories={categories}
				date={date}
				isLoading={isLoading}
			/>

			<CategoryExpenseCard data={categoryExpenses} date={date} isLoading={isLoading} />
		</ScrollView>
	)
}
