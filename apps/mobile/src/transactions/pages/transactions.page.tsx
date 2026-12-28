import {
	extractUniquePeople,
	TransactionFilterType,
	UNASSIGNED_PERSON_KEY,
	type SelectFieldOptions,
} from "@cash-fluence/core"
import {
	useDelayedLoading,
	useFetchCategories,
	useFetchOpeningBalance,
	useFetchTransactions,
	usePeriodFilterContext,
} from "@cash-fluence/core/react"
import { useMemo, useState } from "react"
import { Pressable, ScrollView, Text, View } from "react-native"
import { SelectSheet } from "../../components/ui/select-sheet.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { TextField } from "../../components/ui/text-field.component"
import { useTransactionModal } from "../../contexts/transaction-modal.context"
import { MonthOpeningBalanceCard } from "../components/month-opening-balance-card.component"
import { PersonSummaryCard } from "../components/person-summary-card.component"
import { TransactionCard } from "../components/transaction-card.component"
import { filterTransactions, type TransactionPaymentStatusFilter } from "../helpers/filter-transactions.helper"

const QUERY_FILTER_OPTIONS: { label: string; value: TransactionFilterType }[] = [
	{ label: "Todas", value: TransactionFilterType.ALL },
	{ label: "Vencem", value: TransactionFilterType.DUE_DATE },
	{ label: "Compras", value: TransactionFilterType.CREATE_DATE },
]

const PAYMENT_STATUS_OPTIONS: { label: string; value: TransactionPaymentStatusFilter }[] = [
	{ label: "Todos", value: "all" },
	{ label: "Pagos", value: "paid" },
	{ label: "Pendentes", value: "pending" },
]

export const TransactionsPage = () => {
	const { startDate, endDate, date } = usePeriodFilterContext()
	const { openEditTransaction } = useTransactionModal()

	const [filterType, setFilterType] = useState<TransactionFilterType>(TransactionFilterType.ALL)
	const [search, setSearch] = useState("")
	const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)
	const [selectedPerson, setSelectedPerson] = useState<string | null>(null)
	const [paymentStatus, setPaymentStatus] = useState<TransactionPaymentStatusFilter>("all")

	const { data: transactions, isLoading } = useFetchTransactions({ startDate, endDate, filterType })
	const { data: openingBalance, isLoading: isOpeningBalanceLoading } = useFetchOpeningBalance(startDate)
	const { data: categories } = useFetchCategories()

	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const categoryOptions = useMemo<SelectFieldOptions[]>(() => {
		if (!categories) return []
		return categories
			.filter((category) => category.id !== undefined)
			.map((category) => ({
				label: category.name,
				value: String(category.id),
			}))
	}, [categories])

	const peopleOptions = useMemo<SelectFieldOptions[]>(() => {
		const people = extractUniquePeople(transactions)
		if (people.length === 0) return []
		return [
			...people.map((name) => ({ label: name, value: name })),
			{ label: "Sem pessoa", value: UNASSIGNED_PERSON_KEY },
		]
	}, [transactions])

	const filteredTransactions = useMemo(
		() =>
			filterTransactions(transactions, {
				search,
				categoryId: selectedCategoryId,
				paymentStatus,
				createdBy: selectedPerson,
			}),
		[transactions, search, selectedCategoryId, paymentStatus, selectedPerson]
	)

	return (
		<ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-4 pb-28">
			<View className="flex-row gap-1.5 rounded-xl border border-border bg-secondary p-1">
				{QUERY_FILTER_OPTIONS.map((option) => {
					const isActive = filterType === option.value
					return (
						<Pressable
							key={option.value}
							accessibilityRole="button"
							accessibilityLabel={option.label}
							accessibilityState={{ selected: isActive }}
							onPress={() => setFilterType(option.value)}
							className={[
								"flex-1 items-center rounded-lg py-2",
								isActive ? "bg-card shadow-sm" : "bg-transparent",
							].join(" ")}
						>
							<Text
								className={[
									"text-xs font-medium",
									isActive ? "text-card-foreground" : "text-muted-foreground",
								].join(" ")}
							>
								{option.label}
							</Text>
						</Pressable>
					)
				})}
			</View>

			<TextField
				accessibilityLabel="Buscar transação"
				placeholder="Buscar transação..."
				value={search}
				onChangeText={setSearch}
			/>

			<View className="gap-2">
				<SelectSheet
					placeholder="Todas as categorias"
					sheetTitle="Filtrar por categoria"
					value={selectedCategoryId !== null ? String(selectedCategoryId) : null}
					options={categoryOptions}
					onValueChange={(value) => setSelectedCategoryId(Number(value))}
					allowClear
					clearLabel="Todas as categorias"
					onClear={() => setSelectedCategoryId(null)}
					accessibilityLabel="Filtrar por categoria"
				/>

				{peopleOptions.length > 0 ? (
					<SelectSheet
						placeholder="Todas as pessoas"
						sheetTitle="Filtrar por pessoa"
						value={selectedPerson}
						options={peopleOptions}
						onValueChange={(value) => setSelectedPerson(value)}
						allowClear
						clearLabel="Todas as pessoas"
						onClear={() => setSelectedPerson(null)}
						accessibilityLabel="Filtrar por pessoa"
					/>
				) : null}

				<PersonSummaryCard transactions={transactions} />

				<View className="flex-row gap-1.5">
					{PAYMENT_STATUS_OPTIONS.map((option) => {
						const isActive = paymentStatus === option.value
						return (
							<Pressable
								key={option.value}
								accessibilityRole="button"
								accessibilityLabel={option.label}
								accessibilityState={{ selected: isActive }}
								onPress={() => setPaymentStatus(option.value)}
								className={[
									"flex-1 items-center rounded-lg border py-2",
									isActive ? "border-primary bg-primary" : "border-border bg-card",
								].join(" ")}
							>
								<Text
									className={[
										"text-xs font-medium",
										isActive ? "text-primary-foreground" : "text-muted-foreground",
									].join(" ")}
								>
									{option.label}
								</Text>
							</Pressable>
						)
					})}
				</View>
			</View>

			<MonthOpeningBalanceCard balance={openingBalance ?? 0} date={date} isLoading={isOpeningBalanceLoading} />

			{showDelayedSkeleton ? (
				<View className="gap-3">
					<Skeleton className="h-24 w-full rounded-xl" />
					<Skeleton className="h-24 w-full rounded-xl" />
					<Skeleton className="h-24 w-full rounded-xl" />
				</View>
			) : filteredTransactions.length === 0 ? (
				<View className="items-center justify-center rounded-xl border border-dashed border-border py-12">
					<Text className="text-sm text-muted-foreground">Nenhuma transação encontrada</Text>
				</View>
			) : (
				<View className="gap-3">
					{filteredTransactions.map((item) => (
						<TransactionCard
							key={item.id ?? `${item.description}-${item.dueDate.valueOf()}`}
							transaction={item}
							onEdit={openEditTransaction}
							filterDate={date}
							filterType={filterType}
						/>
					))}
				</View>
			)}
		</ScrollView>
	)
}
