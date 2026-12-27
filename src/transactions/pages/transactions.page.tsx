import { useCallback, useState } from "react"
import { Button } from "../../components/ui/button.component"
import { CardList } from "../../components/ui/card-list.component"
import { DateFilter } from "../../components/ui/date-filter.component"
import { ToggleGroup, ToggleGroupItem } from "../../components/ui/toggle-group.component"
import { usePeriodFilterContext } from "../../contexts/period-filter.context"
import { useFetchOpeningBalance } from "../../hooks/use-fetch-opening-balance.hook"
import { useFetchTransactions } from "../../hooks/use-fetch-transactions.hook"
import { MonthOpeningBalanceCard } from "../components/month-opening-balance-card.component"
import { TransactionCard } from "../components/transaction-card.component"
import { TransactionForm } from "../components/transaction-form.component"
import { TransactionFilterType } from "../constants/transaction-filter-type.constants"
import { Transaction } from "../entities/transaction.model"

export const Transactions = () => {
	const [isFormOpen, setIsFormOpen] = useState(false)
	const [transaction, setTransaction] = useState<Transaction | null>(null)
	const [filterType, setFilterType] = useState<TransactionFilterType>(TransactionFilterType.ALL)
	const { startDate, endDate, date } = usePeriodFilterContext()

	const { data, isLoading } = useFetchTransactions({ startDate, endDate, filterType })
	const { data: openingBalance, isLoading: isOpeningBalanceLoading } = useFetchOpeningBalance(startDate)

	const handleOnEdit = useCallback((transaction: Transaction) => {
		setTransaction(transaction)
		setIsFormOpen(true)
	}, [])

	const handleOnClose = useCallback(() => {
		setTransaction(null)
		setIsFormOpen(false)
	}, [])

	const handleOnOpen = useCallback(() => {
		setIsFormOpen(true)
	}, [])

	const handleFilterChange = (value: string) => {
		if (value) setFilterType(Number(value) as TransactionFilterType)
	}

	return (
		<>
			<div className="flex flex-1 flex-col gap-4 overflow-auto">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-4">
						<DateFilter />
						<ToggleGroup
							type="single"
							value={filterType.toString()}
							onValueChange={handleFilterChange}
							className="border rounded-md"
						>
							<ToggleGroupItem value={TransactionFilterType.ALL.toString()} className="text-xs px-3">
								Todas
							</ToggleGroupItem>
							<ToggleGroupItem value={TransactionFilterType.DUE_DATE.toString()} className="text-xs px-3">
								Vencem
							</ToggleGroupItem>
							<ToggleGroupItem
								value={TransactionFilterType.CREATE_DATE.toString()}
								className="text-xs px-3"
							>
								Compras
							</ToggleGroupItem>
						</ToggleGroup>
					</div>

					<Button onClick={handleOnOpen}>Criar nova transação</Button>
				</div>
				<div className="px-4">
					<MonthOpeningBalanceCard
						balance={openingBalance ?? 0}
						date={date}
						isLoading={isOpeningBalanceLoading}
					/>
				</div>
				<div className="overflow-auto flex-1 flex p-4">
					<CardList
						noContentText="Nenhuma transação encontrada"
						data={data}
						isLoading={isLoading}
						render={(item) => (
							<TransactionCard
								transaction={item}
								key={item.id}
								onEdit={handleOnEdit}
								filterDate={date}
								filterType={filterType}
							/>
						)}
					/>
				</div>
			</div>
			<TransactionForm
				transaction={transaction}
				open={isFormOpen}
				onOpenChange={setIsFormOpen}
				onClose={handleOnClose}
			/>
		</>
	)
}
