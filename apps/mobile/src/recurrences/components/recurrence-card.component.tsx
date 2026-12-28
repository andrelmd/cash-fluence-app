import { formatCurrency, getErrorMessage, TransactionType, type Recurrence } from "@cash-fluence/core"
import { useDeleteRecurrence, useFetchCategories } from "@cash-fluence/core/react"
import { Edit, RefreshCcw, Trash } from "lucide-react-native"
import { useMemo, useState } from "react"
import { Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { Card } from "../../components/ui/card.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { ConfirmDialog } from "../../components/ui/confirm-dialog.component"

export interface RecurrenceCardProps {
	recurrence: Recurrence
	onEdit?: (recurrence: Recurrence) => void
}

export const RecurrenceCard = ({ recurrence, onEdit }: RecurrenceCardProps) => {
	const { amount, categoryIds, dueDate, description, type } = recurrence
	const { data: allCategories } = useFetchCategories()
	const { mutateAsync: deleteRecurrence, isPending: isDeleting } = useDeleteRecurrence()
	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

	const categories = useMemo(() => {
		if (!allCategories || !categoryIds) return []
		return allCategories.filter((cat) => cat.id !== undefined && categoryIds.includes(cat.id))
	}, [allCategories, categoryIds])

	const isIncome = type === TransactionType.INCOME

	const handleConfirmDelete = async () => {
		if (isDeleting) return
		try {
			await deleteRecurrence(recurrence)
			toast.success("Recorrência excluída com sucesso")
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
							<RefreshCcw size={18} color={isIncome ? "#10b981" : "#ef4444"} />
						</View>

						<View className="flex-1 gap-1">
							<Text className="text-sm font-semibold text-card-foreground">{description}</Text>

							{categories.length > 0 ? (
								<View className="flex-row flex-wrap items-center gap-2">
									{categories.map((category) => (
										<View key={category.id} className="flex-row items-center gap-1">
											<ColorCircle color={category.color} size="xs" />
											<Text className="text-xs text-muted-foreground">{category.name}</Text>
										</View>
									))}
								</View>
							) : null}

							<Text className="text-xs text-muted-foreground">{`Todo dia ${dueDate.format("D")}`}</Text>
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
							{onEdit ? (
								<Button
									variant="ghost"
									size="icon-sm"
									accessibilityLabel={`Editar ${description}`}
									onPress={() => onEdit(recurrence)}
								>
									<Edit size={16} color="#737373" />
								</Button>
							) : null}
							<Button
								variant="ghost"
								size="icon-sm"
								accessibilityLabel={`Excluir ${description}`}
								onPress={() => setIsDeleteConfirmOpen(true)}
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
				title="Excluir recorrência?"
				description={`Tem certeza que deseja excluir a recorrência ${description}?`}
				confirmLabel="Excluir"
				variant="destructive"
				isLoading={isDeleting}
				onConfirm={handleConfirmDelete}
			/>
		</>
	)
}
