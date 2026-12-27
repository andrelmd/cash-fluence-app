import {
	formatCurrency,
	getErrorMessage,
	isIncome,
	Transaction,
	TransactionType,
	type Category,
} from "@cash-fluence/core"
import { useDelayedLoading, useUpdateTransaction } from "@cash-fluence/core/react"
import dayjs, { type Dayjs } from "dayjs"
import { ArrowDownCircle, ArrowUpCircle, Check } from "lucide-react-native"
import { useCallback, useMemo, useState } from "react"
import { Text, View } from "react-native"
import { toast } from "sonner-native"
import { Badge, type BadgeVariant } from "../../components/ui/badge.component"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { Skeleton } from "../../components/ui/skeleton.component"

export interface PendingTransactionsListProps {
	transactions: Transaction[]
	categories?: Category[]
	date: Dayjs
	isLoading?: boolean
}

interface DueStatusBadge {
	variant: BadgeVariant
	label: string
}

const getDueStatusBadge = (dueDate: Dayjs): DueStatusBadge => {
	const today = dayjs()
	if (dueDate.isBefore(today, "day")) {
		return {
			variant: "destructive",
			label: `Vencida ${dueDate.format("DD/MM")}`,
		}
	}
	if (dueDate.isSame(today, "day")) {
		return {
			variant: "default",
			label: "Vence hoje",
		}
	}
	return {
		variant: "secondary",
		label: `Vence ${dueDate.format("DD/MM")}`,
	}
}

export const PendingTransactionsList = ({
	transactions,
	categories = [],
	date,
	isLoading = false,
}: PendingTransactionsListProps) => {
	const { mutateAsync: updateTransaction, isPending } = useUpdateTransaction()
	const [pendingRowId, setPendingRowId] = useState<number | null>(null)
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const sortedTransactions = useMemo(
		() => [...transactions].sort((a, b) => a.dueDate.valueOf() - b.dueDate.valueOf()),
		[transactions]
	)

	const categoriesById = useMemo(() => {
		const map = new Map<number, Category>()
		for (const category of categories) {
			if (category.id !== undefined) {
				map.set(category.id, category)
			}
		}
		return map
	}, [categories])

	const totals = useMemo(
		() =>
			sortedTransactions.reduce(
				(acc, transaction) => {
					if (transaction.type === TransactionType.EXPENSE) {
						acc.payable += transaction.amount
					} else {
						acc.receivable += transaction.amount
					}
					return acc
				},
				{ payable: 0, receivable: 0 }
			),
		[sortedTransactions]
	)

	const handleMarkAsPaid = useCallback(
		async (transaction: Transaction) => {
			if (isPending || pendingRowId !== null) return

			setPendingRowId(transaction.id ?? -1)
			try {
				const updatedTransaction = new Transaction({
					...transaction,
					paymentDate: dayjs(),
				})
				await updateTransaction({ transaction: updatedTransaction, saveInInstallments: false })
				toast.success("Lançamento marcado como pago.")
			} catch (error) {
				toast.error(getErrorMessage(error))
			} finally {
				setPendingRowId(null)
			}
		},
		[isPending, pendingRowId, updateTransaction]
	)

	if (showDelayedSkeleton) {
		return <Skeleton testID="pending-transactions-skeleton" className="h-[260px] w-full rounded-xl" />
	}

	const isMutating = isPending || pendingRowId !== null

	return (
		<Card>
			<CardHeader>
				<CardTitle>Lançamentos pendentes</CardTitle>
				<CardDescription>
					<Text className="capitalize">{date.format("MMMM YYYY")}</Text> · Não pagos com vencimento até o fim
					do mês selecionado, incluindo atrasados.
				</CardDescription>
			</CardHeader>

			<CardContent className="gap-3">
				{sortedTransactions.length === 0 ? (
					<View className="py-8 items-center justify-center">
						<Text className="text-sm text-muted-foreground">Nenhum lançamento pendente</Text>
					</View>
				) : (
					<>
						<View className="flex-row flex-wrap gap-x-4 gap-y-1">
							{totals.payable > 0 && (
								<Text className="text-xs text-muted-foreground">
									A pagar: {formatCurrency(totals.payable)}
								</Text>
							)}
							{totals.receivable > 0 && (
								<Text className="text-xs text-muted-foreground">
									A receber: {formatCurrency(totals.receivable)}
								</Text>
							)}
						</View>

						<View className="gap-2.5">
							{sortedTransactions.map((transaction, index) => {
								const status = getDueStatusBadge(transaction.dueDate)
								const isTransactionIncome = isIncome(transaction.type)
								const rowKey = transaction.id ?? `${transaction.description}-${index}`

								return (
									<View
										key={rowKey}
										testID={`pending-transaction-row-${transaction.id ?? index}`}
										className="flex-row items-center justify-between gap-3 rounded-lg border border-border bg-background/50 p-3"
									>
										<View className="flex-1 gap-1.5">
											<View className="flex-row flex-wrap items-center gap-2">
												<Badge variant={status.variant}>{status.label}</Badge>
												<View className="flex-row items-center gap-1">
													{isTransactionIncome ? (
														<ArrowUpCircle size={14} color="#16a34a" />
													) : (
														<ArrowDownCircle size={14} color="#dc2626" />
													)}
													<Text
														className={`text-xs font-semibold ${
															isTransactionIncome
																? "text-emerald-600 dark:text-emerald-400"
																: "text-red-600 dark:text-red-400"
														}`}
													>
														{formatCurrency(transaction.amount)}
													</Text>
												</View>
											</View>

											<Text className="text-sm font-medium text-foreground" numberOfLines={2}>
												{transaction.description}
											</Text>

											{transaction.categoryIds.length > 0 && (
												<View className="flex-row flex-wrap gap-1.5">
													{transaction.categoryIds.map((categoryId) => {
														const category = categoriesById.get(categoryId)
														if (!category) return null
														return (
															<Badge key={categoryId} variant="outline" className="gap-1">
																<ColorCircle color={category.color} size="xs" />
																<Text className="text-[11px] text-muted-foreground">
																	{category.name}
																</Text>
															</Badge>
														)
													})}
												</View>
											)}
										</View>

										<Button
											variant="outline"
											size="icon-sm"
											disabled={isMutating}
											loading={pendingRowId === transaction.id}
											accessibilityLabel={`Marcar ${transaction.description} como pago`}
											onPress={() => void handleMarkAsPaid(transaction)}
										>
											{pendingRowId === transaction.id ? null : (
												<Check size={16} color="#16a34a" />
											)}
										</Button>
									</View>
								)
							})}
						</View>
					</>
				)}
			</CardContent>
		</Card>
	)
}
