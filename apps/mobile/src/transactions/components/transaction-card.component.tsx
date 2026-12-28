import {
	formatCurrency,
	getErrorMessage,
	Transaction,
	TransactionFilterType,
	TransactionType,
} from "@cash-fluence/core"
import { useDeleteTransaction, useFetchCategories, useUpdateTransaction } from "@cash-fluence/core/react"
import dayjs, { type Dayjs } from "dayjs"
import { ArrowDownCircle, ArrowUpCircle, CheckCircle2, Circle, Edit, Trash } from "lucide-react-native"
import { useMemo, useState } from "react"
import { Text, View } from "react-native"
import { toast } from "sonner-native"
import { Badge } from "../../components/ui/badge.component"
import { Button } from "../../components/ui/button.component"
import { Card } from "../../components/ui/card.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { ConfirmDialog } from "../../components/ui/confirm-dialog.component"
import { TransactionDeleteInstallmentsDialog } from "./transaction-delete-installments-dialog.component"

export interface TransactionCardProps {
	transaction: Transaction
	onEdit?: (transaction: Transaction) => void
	filterDate?: Dayjs
	filterType?: TransactionFilterType
}

export const TransactionCard = ({
	transaction,
	onEdit,
	filterDate,
	filterType = TransactionFilterType.ALL,
}: TransactionCardProps) => {
	const {
		amount,
		categoryIds,
		dueDate,
		currentInstallment,
		description,
		installments,
		type,
		paymentDate,
		installmentCode,
		paymentMethod,
		createdBy,
	} = transaction

	const { data: categories } = useFetchCategories()
	const { mutateAsync: updateTransaction, isPending: isUpdating } = useUpdateTransaction()
	const { mutateAsync: deleteTransaction, isPending: isDeleting } = useDeleteTransaction()

	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
	const [isInstallmentsDeleteOpen, setIsInstallmentsDeleteOpen] = useState(false)

	const transactionCategories = useMemo(() => {
		if (!categories || !categoryIds) return []
		return categories.filter((category) => category.id !== undefined && categoryIds.includes(category.id))
	}, [categories, categoryIds])

	const inclusionType = useMemo(() => {
		if (!filterDate) return null
		const dueDateInMonth =
			transaction.dueDate.month() === filterDate.month() && transaction.dueDate.year() === filterDate.year()
		const createDateInMonth =
			transaction.createDate.month() === filterDate.month() && transaction.createDate.year() === filterDate.year()

		if (dueDateInMonth && createDateInMonth) return "both"
		if (dueDateInMonth) return "dueDate"
		if (createDateInMonth) return "createDate"
		return null
	}, [filterDate, transaction.dueDate, transaction.createDate])

	const isIncome = type === TransactionType.INCOME
	const isPaid = paymentDate !== null

	const handleTogglePaid = async () => {
		if (isUpdating) return
		try {
			const nextPaymentDate = isPaid ? null : dayjs()
			await updateTransaction({
				transaction: new Transaction({
					...transaction,
					paymentDate: nextPaymentDate,
				}),
				saveInInstallments: false,
			})
			toast.success(isPaid ? "Transação marcada como pendente" : "Transação marcada como paga")
		} catch (error) {
			toast.error(getErrorMessage(error))
		}
	}

	const handleDeletePress = () => {
		if (!transaction.id) return
		if (installmentCode) {
			setIsInstallmentsDeleteOpen(true)
			return
		}
		setIsDeleteConfirmOpen(true)
	}

	const handleConfirmDelete = async () => {
		if (isDeleting) return
		try {
			await deleteTransaction(transaction)
			toast.success("Transação excluída com sucesso")
			setIsDeleteConfirmOpen(false)
		} catch (error) {
			toast.error(getErrorMessage(error))
		}
	}

	return (
		<>
			<Card>
				<View className="flex-row items-start justify-between gap-3">
					<View className="flex-1 flex-row items-start gap-3">
						<View
							className={[
								"mt-0.5 rounded-full p-2",
								isIncome ? "bg-emerald-500/15" : "bg-red-500/15",
							].join(" ")}
						>
							{isIncome ? (
								<ArrowUpCircle size={18} color="#10b981" />
							) : (
								<ArrowDownCircle size={18} color="#ef4444" />
							)}
						</View>

						<View className="flex-1 gap-1">
							<View className="flex-row flex-wrap items-center gap-1.5">
								<Text className="text-sm font-semibold text-card-foreground">{description}</Text>
								{installments && installments > 0 ? (
									<Badge variant="secondary">{`${currentInstallment ?? 1}/${installments}x`}</Badge>
								) : null}
								{createdBy ? <Badge variant="outline">{createdBy}</Badge> : null}
							</View>

							{transactionCategories.length > 0 ? (
								<View className="flex-row flex-wrap items-center gap-2">
									{transactionCategories.map((category) => (
										<View key={category.id} className="flex-row items-center gap-1">
											<ColorCircle color={category.color} size="xs" />
											<Text className="text-xs text-muted-foreground">{category.name}</Text>
										</View>
									))}
								</View>
							) : null}

							<View className="flex-row flex-wrap items-center gap-1.5">
								{paymentMethod ? (
									<Text className="text-xs text-muted-foreground">{paymentMethod}</Text>
								) : null}
								{paymentMethod ? <Text className="text-xs text-muted-foreground">•</Text> : null}
								<Text className="text-xs text-muted-foreground">
									{paymentDate
										? `${paymentDate.format("DD/MM/YYYY")} • Pago`
										: dueDate.format("DD/MM/YYYY")}
								</Text>
							</View>

							{filterType === TransactionFilterType.ALL && inclusionType && inclusionType !== "both" ? (
								<Text className="text-[11px] text-muted-foreground">
									{inclusionType === "createDate"
										? "Incluída por data de compra"
										: "Incluída por data de vencimento"}
								</Text>
							) : null}
						</View>
					</View>

					<View className="items-end gap-1.5">
						<Text
							className={[
								"text-sm font-bold",
								isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
							].join(" ")}
						>
							{isIncome ? "+" : "-"}
							{formatCurrency(amount)}
						</Text>

						<View className="flex-row items-center gap-1">
							<Button
								variant="ghost"
								size="icon-sm"
								disabled={isUpdating}
								accessibilityLabel={
									isPaid ? `Marcar ${description} como pendente` : `Marcar ${description} como pago`
								}
								onPress={() => void handleTogglePaid()}
							>
								{isPaid ? (
									<CheckCircle2 size={16} color="#10b981" />
								) : (
									<Circle size={16} color="#737373" />
								)}
							</Button>
							{onEdit ? (
								<Button
									variant="ghost"
									size="icon-sm"
									accessibilityLabel={`Editar ${description}`}
									onPress={() => onEdit(transaction)}
								>
									<Edit size={16} color="#737373" />
								</Button>
							) : null}
							<Button
								variant="ghost"
								size="icon-sm"
								accessibilityLabel={`Excluir ${description}`}
								onPress={handleDeletePress}
							>
								<Trash size={16} color="#ef4444" />
							</Button>
						</View>
					</View>
				</View>
			</Card>

			<ConfirmDialog
				open={isDeleteConfirmOpen}
				onOpenChange={setIsDeleteConfirmOpen}
				title="Excluir transação?"
				description={`Tem certeza que deseja excluir a transação ${description}?`}
				confirmLabel="Excluir"
				variant="destructive"
				isLoading={isDeleting}
				onConfirm={handleConfirmDelete}
			/>

			<TransactionDeleteInstallmentsDialog
				transaction={transaction}
				open={isInstallmentsDeleteOpen}
				onOpenChange={setIsInstallmentsDeleteOpen}
			/>
		</>
	)
}
