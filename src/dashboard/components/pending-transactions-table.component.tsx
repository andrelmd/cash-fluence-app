import { Badge } from "@/components/ui/badge.component"
import { Button } from "@/components/ui/button.component"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.component"
import { formatCurrency } from "@/utils/format-currency.util"
import { cva } from "class-variance-authority"
import dayjs, { Dayjs } from "dayjs"
import { ArrowDownCircleIcon, ArrowUpCircleIcon, Check } from "lucide-react"
import { useCallback, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { useDelayedLoading } from "../../hooks/use-delayed-loading.hook"
import { useUpdateTransaction } from "../../hooks/use-update-transaction.hook"
import { Category } from "../../categories/entities/category.model"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Transaction } from "../../transactions/entities/transaction.model"

const transactionIconVariants = cva("w-4 h-4", {
	variants: {
		type: {
			[TransactionType.INCOME]: "text-green-600 dark:text-green-400",
			[TransactionType.EXPENSE]: "text-red-600 dark:text-red-400",
		},
	},
})

interface PendingTransactionsTableProps {
	transactions: Transaction[]
	categories?: Category[]
	date: Dayjs
	isLoading?: boolean
}

export const PendingTransactionsTable = ({
	transactions,
	categories = [],
	date,
	isLoading = false,
}: PendingTransactionsTableProps) => {
	const { mutateAsync: updateTransaction } = useUpdateTransaction()
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const sortedTransactions = useMemo(
		() => [...transactions].sort((a, b) => a.dueDate.valueOf() - b.dueDate.valueOf()),
		[transactions]
	)
	const categoriesById = useMemo(() => {
		const map = new Map<number, Category>()
		for (const category of categories) {
			if (category.id !== undefined) map.set(category.id, category)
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
			const updatedTransaction = new Transaction({
				...transaction,
				paymentDate: dayjs(),
			})
			await updateTransaction({ transaction: updatedTransaction, saveInInstallments: false })
		},
		[updateTransaction]
	)

	if (showDelayedSkeleton) return <Skeleton className="h-[400px] w-full" />

	return (
		<Card className="flex h-[400px] w-full flex-col shadow-sm">
			<CardHeader>
				<CardTitle>Lançamentos pendentes</CardTitle>
				<CardDescription>
					<span className="capitalize">{date.format("MMMM YYYY")}</span> · Não pagos com vencimento até o fim
					do mês selecionado, incluindo atrasados.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex min-h-0 flex-1 flex-col p-0">
				{sortedTransactions.length === 0 ? (
					<div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-muted-foreground">
						Nenhum lançamento pendente
					</div>
				) : (
					<>
						<div className="flex flex-wrap gap-x-4 gap-y-1 px-6 pb-3 text-xs text-muted-foreground">
							{totals.payable > 0 && (
								<span className="tabular-nums">A pagar: {formatCurrency(totals.payable)}</span>
							)}
							{totals.receivable > 0 && (
								<span className="tabular-nums">A receber: {formatCurrency(totals.receivable)}</span>
							)}
						</div>
						<div className="min-h-0 flex-1 overflow-auto px-6">
							<Table>
								<TableHeader className="sticky top-0 z-10 bg-card">
									<TableRow className="hover:bg-card">
										<TableHead>Situação</TableHead>
										<TableHead>Descrição</TableHead>
										<TableHead>Categoria</TableHead>
										<TableHead>Tipo</TableHead>
										<TableHead>Valor</TableHead>
										<TableHead>Ações</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{sortedTransactions.map((transaction) => {
										const isExpired = transaction.dueDate.isBefore(dayjs(), "day")
										const isToday = transaction.dueDate.isSame(dayjs(), "day")

										let badgeVariant: "default" | "secondary" | "destructive" | "outline" =
											"secondary"
										let statusText = `Vence ${transaction.dueDate.format("DD/MM")}`

										if (isExpired) {
											badgeVariant = "destructive"
											statusText = `Vencida ${transaction.dueDate.format("DD/MM")}`
										} else if (isToday) {
											badgeVariant = "default"
											statusText = "Vence hoje"
										}

										return (
											<TableRow key={transaction.id}>
												<TableCell>
													<Badge variant={badgeVariant}>{statusText}</Badge>
												</TableCell>
												<TableCell className="max-w-[200px] truncate whitespace-pre-wrap">
													{transaction.description}
												</TableCell>
												<TableCell>
													<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
														{transaction.categoryIds?.map((id) => {
															const category = categoriesById.get(id)
															if (!category) return null
															return (
																<div key={id} className="flex items-center gap-1.5">
																	<ColorCircle
																		className="h-2 w-2"
																		color={category.color}
																	/>
																	<span>{category.name}</span>
																</div>
															)
														})}
													</div>
												</TableCell>
												<TableCell className="text-center">
													{transaction.type === TransactionType.EXPENSE ? (
														<ArrowDownCircleIcon
															className={transactionIconVariants({
																type: TransactionType.EXPENSE,
															})}
														/>
													) : (
														<ArrowUpCircleIcon
															className={transactionIconVariants({
																type: TransactionType.INCOME,
															})}
														/>
													)}
												</TableCell>
												<TableCell className="font-bold tabular-nums">
													{formatCurrency(transaction.amount)}
												</TableCell>
												<TableCell>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8 text-muted-foreground hover:text-primary"
														onClick={() => handleMarkAsPaid(transaction)}
														title="Marcar como pago"
														aria-label={`Marcar ${transaction.description} como pago`}
													>
														<Check className="h-4 w-4" />
													</Button>
												</TableCell>
											</TableRow>
										)
									})}
								</TableBody>
							</Table>
						</div>
					</>
				)}
			</CardContent>
		</Card>
	)
}
