import { formatCurrency, getErrorMessage, type Category } from "@cash-fluence/core"
import { useDeleteCategory } from "@cash-fluence/core/react"
import { Edit, Trash } from "lucide-react-native"
import { memo, useState } from "react"
import { Text, View } from "react-native"
import { toast } from "sonner-native"
import { Badge } from "../../components/ui/badge.component"
import { Button } from "../../components/ui/button.component"
import { Card } from "../../components/ui/card.component"
import { ColorCircle } from "../../components/ui/color-circle.component"
import { ConfirmDialog } from "../../components/ui/confirm-dialog.component"
import { ProgressBar, type ProgressBarTone } from "../../components/ui/progress-bar.component"

export interface CategoryCardProps {
	category: Category
	spent: number
	onEdit?: (category: Category) => void
}

const getProgressTone = (ratio: number): ProgressBarTone => {
	if (ratio > 1) return "destructive"
	if (ratio >= 0.8) return "warning"
	return "default"
}

const getDeleteErrorMessage = (error: unknown): string => {
	const rawMessage = getErrorMessage(error)
	if (rawMessage.toLowerCase().includes("foreign key")) {
		return "Não é possível excluir uma categoria vinculada a planejamentos."
	}
	return rawMessage
}

export const CategoryCard = memo(({ category, spent, onEdit }: CategoryCardProps) => {
	const { color, name, monthlyLimit } = category
	const { mutateAsync: deleteCategory, isPending: isDeleting } = useDeleteCategory()
	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

	const hasLimit = typeof monthlyLimit === "number" && monthlyLimit > 0
	const ratio = hasLimit ? spent / monthlyLimit : 0
	const isExceeded = hasLimit && spent > monthlyLimit

	const handleConfirmDelete = async () => {
		if (isDeleting) return
		try {
			await deleteCategory(category)
			toast.success("Categoria excluída com sucesso")
			setIsDeleteConfirmOpen(false)
		} catch (error) {
			toast.error(getDeleteErrorMessage(error))
		}
	}

	return (
		<>
			<Card>
				<View className="gap-3">
					<View className="flex-row items-center justify-between gap-3">
						<View className="flex-1 flex-row items-center gap-2.5">
							<ColorCircle color={color} size="sm" />
							<Text className="flex-1 text-base font-semibold text-card-foreground">{name}</Text>
						</View>

						<View className="flex-row items-center gap-1">
							{onEdit ? (
								<Button
									variant="ghost"
									size="icon-sm"
									accessibilityLabel={`Editar ${name}`}
									onPress={() => onEdit(category)}
								>
									<Edit size={16} color="#737373" />
								</Button>
							) : null}
							<Button
								variant="ghost"
								size="icon-sm"
								accessibilityLabel={`Excluir ${name}`}
								onPress={() => setIsDeleteConfirmOpen(true)}
							>
								<Trash size={16} color="#ef4444" />
							</Button>
						</View>
					</View>

					{hasLimit ? (
						<View className="gap-1.5">
							<ProgressBar
								testID="category-progress-bar"
								value={spent}
								max={monthlyLimit}
								tone={getProgressTone(ratio)}
							/>
							<View className="flex-row flex-wrap items-center justify-between gap-2">
								<Text className="text-xs text-muted-foreground">
									{`Gasto: ${formatCurrency(spent)} / Limite: ${formatCurrency(monthlyLimit)}`}
								</Text>
								<Text
									className={[
										"text-xs font-medium",
										isExceeded ? "text-destructive" : "text-muted-foreground",
									].join(" ")}
								>
									{isExceeded
										? `Excedeu: ${formatCurrency(spent - monthlyLimit)}`
										: `Restam: ${formatCurrency(monthlyLimit - spent)}`}
								</Text>
							</View>
						</View>
					) : (
						<View className="flex-row items-center justify-between">
							<Text className="text-xs text-muted-foreground">{`Gasto no mês: ${formatCurrency(spent)}`}</Text>
							<Badge variant="secondary">Sem limite</Badge>
						</View>
					)}
				</View>
			</Card>

			<ConfirmDialog
				open={isDeleteConfirmOpen}
				onOpenChange={setIsDeleteConfirmOpen}
				title="Excluir categoria?"
				description={`Tem certeza que deseja excluir a categoria ${name}?`}
				confirmLabel="Excluir"
				variant="destructive"
				isLoading={isDeleting}
				onConfirm={handleConfirmDelete}
			/>
		</>
	)
})

CategoryCard.displayName = "CategoryCard"
