import { formatCurrency, getErrorMessage, type Planning } from "@cash-fluence/core"
import { useDeletePlanning, useFetchOneCategory } from "@cash-fluence/core/react"
import { Edit, Trash } from "lucide-react-native"
import { useState } from "react"
import { Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { Card } from "../../components/ui/card.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { ConfirmDialog } from "../../components/ui/confirm-dialog.component"
import { ProgressBar, type ProgressBarTone } from "../../components/ui/progress-bar.component"

export interface PlanningCardProps {
	plan: Planning
	spent?: number
	onEdit?: (plan: Planning) => void
}

const getProgressTone = (ratio: number): ProgressBarTone => {
	if (ratio > 1) return "destructive"
	if (ratio >= 0.8) return "warning"
	return "default"
}

export const PlanningCard = ({ plan, spent = 0, onEdit }: PlanningCardProps) => {
	const { amount, categoryId } = plan
	const { data: category } = useFetchOneCategory(categoryId)
	const { mutateAsync: deletePlanning, isPending: isDeleting } = useDeletePlanning()
	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

	const categoryName = category?.name ?? "Categoria"
	const ratio = amount > 0 ? spent / amount : 0
	const percentage = Math.round(ratio * 100)
	const isExceeded = amount > 0 && spent > amount

	const handleConfirmDelete = async () => {
		if (isDeleting) return
		try {
			await deletePlanning(plan)
			toast.success("Planejamento excluído com sucesso")
			setIsDeleteConfirmOpen(false)
		} catch (error) {
			toast.error(getErrorMessage(error))
		}
	}

	return (
		<>
			<Card>
				<View className="gap-3">
					<View className="flex-row items-center justify-between gap-3">
						<View className="flex-1 flex-row items-center gap-2.5">
							{category ? <ColorCircle color={category.color} size="sm" /> : null}
							<Text className="flex-1 text-base font-semibold text-card-foreground">{categoryName}</Text>
						</View>

						<View className="flex-row items-center gap-1">
							{onEdit ? (
								<Button
									variant="ghost"
									size="icon-sm"
									accessibilityLabel={`Editar planejamento ${categoryName}`}
									onPress={() => onEdit(plan)}
								>
									<Edit size={16} color="#737373" />
								</Button>
							) : null}
							<Button
								variant="ghost"
								size="icon-sm"
								accessibilityLabel={`Excluir planejamento ${categoryName}`}
								onPress={() => setIsDeleteConfirmOpen(true)}
							>
								<Trash size={16} color="#ef4444" />
							</Button>
						</View>
					</View>

					<ProgressBar
						testID="planning-progress-bar"
						value={spent}
						max={amount}
						tone={getProgressTone(ratio)}
					/>

					<View className="flex-row flex-wrap items-center justify-between gap-2">
						<Text className="text-xs text-muted-foreground">
							{`Gasto: ${formatCurrency(spent)} / Planejado: ${formatCurrency(amount)}`}
						</Text>
						<Text
							className={[
								"text-xs font-medium",
								isExceeded ? "text-destructive" : "text-muted-foreground",
							].join(" ")}
						>
							{isExceeded ? `Excedeu ${formatCurrency(spent - amount)}` : `${percentage}% utilizado`}
						</Text>
					</View>
				</View>
			</Card>

			<ConfirmDialog
				open={isDeleteConfirmOpen}
				onOpenChange={setIsDeleteConfirmOpen}
				title="Excluir planejamento?"
				description={`Tem certeza que deseja excluir o planejamento de ${categoryName}?`}
				confirmLabel="Excluir"
				variant="destructive"
				isLoading={isDeleting}
				onConfirm={handleConfirmDelete}
			/>
		</>
	)
}
