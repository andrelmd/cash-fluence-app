import { extractUniquePeople, Transaction, TransactionFilterType, UNASSIGNED_PERSON_KEY } from "@cash-fluence/core"
import { usePeriodFilterContext, useFetchOpeningBalance, useFetchTransactions } from "@cash-fluence/core/react"
import { useCallback, useMemo, useState } from "react"
import { Button } from "../../components/ui/button.component"
import { CardList } from "../../components/ui/card-list.component"
import { DateFilter } from "../../components/ui/date-filter.component"
import { SelectField } from "../../components/ui/select-field.component"
import { ToggleGroup, ToggleGroupItem } from "../../components/ui/toggle-group.component"
import { MonthOpeningBalanceCard } from "../components/month-opening-balance-card.component"
import { PersonSummaryCard } from "../components/person-summary-card.component"
import { TransactionCard } from "../components/transaction-card.component"
import { TransactionForm } from "../components/transaction-form.component"

const ALL_PEOPLE_FILTER = "__all__"

export const Transactions = () => {
	const [isFormOpen, setIsFormOpen] = useState(false)
	const [transaction, setTransaction] = useState<Transaction | null>(null)
	const [filterType, setFilterType] = useState<TransactionFilterType>(TransactionFilterType.ALL)
	const [selectedPerson, setSelectedPerson] = useState<string>(ALL_PEOPLE_FILTER)
	const { startDate, endDate, date } = usePeriodFilterContext()

	const { data, isLoading } = useFetchTransactions({ startDate, endDate, filterType })
	const { data: openingBalance, isLoading: isOpeningBalanceLoading } = useFetchOpeningBalance(startDate)

	const peopleOptions = useMemo(() => {
		const people = extractUniquePeople(data)
		if (people.length === 0) return []
		return [
			{ label: "Todas as pessoas", value: ALL_PEOPLE_FILTER },
			...people.map((name) => ({ label: name, value: name })),
			{ label: "Sem pessoa", value: UNASSIGNED_PERSON_KEY },
		]
	}, [data])

	const filteredData = useMemo(() => {
		if (!data || selectedPerson === ALL_PEOPLE_FILTER) return data
		if (selectedPerson === UNASSIGNED_PERSON_KEY) {
			return data.filter((item) => !item.createdBy?.trim())
		}
		return data.filter((item) => item.createdBy?.trim() === selectedPerson)
	}, [data, selectedPerson])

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
						{peopleOptions.length > 0 && (
							<div className="w-44">
								<SelectField
									label=""
									options={peopleOptions}
									slotProps={{
										select: {
											value: selectedPerson,
											onValueChange: setSelectedPerson,
										},
									}}
								/>
							</div>
						)}
					</div>

					<Button onClick={handleOnOpen}>Criar nova transação</Button>
				</div>
				<div className="flex flex-col gap-3 px-4">
					<MonthOpeningBalanceCard
						balance={openingBalance ?? 0}
						date={date}
						isLoading={isOpeningBalanceLoading}
					/>
					<PersonSummaryCard transactions={data} />
				</div>
				<div className="overflow-auto flex-1 flex p-4">
					<CardList
						noContentText="Nenhuma transação encontrada"
						data={filteredData}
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
