import {
	buildSpentByCategoryMap,
	calculateCategoryExpenses,
	TransactionFilterType,
	type Planning,
} from "@cash-fluence/core"
import {
	useDelayedLoading,
	useFetchCategories,
	useFetchPlanningsByPeriod,
	useFetchTransactions,
	usePeriodFilterContext,
} from "@cash-fluence/core/react"
import { Plus } from "lucide-react-native"
import { useCallback, useMemo, useState } from "react"
import { ScrollView, Text, View } from "react-native"
import { Button } from "../../components/ui/button.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { PlanningCard } from "../components/planning-card.component"
import { PlanningFormModal } from "../components/planning-form-modal.component"

export const PlanningsPage = () => {
	const { month, year, startDate, endDate } = usePeriodFilterContext()
	const { data: plannings, isLoading } = useFetchPlanningsByPeriod({ month, year })
	const { data: transactions } = useFetchTransactions({
		startDate,
		endDate,
		filterType: TransactionFilterType.DUE_DATE,
	})
	const { data: categories } = useFetchCategories()

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingPlanning, setEditingPlanning] = useState<Planning | null>(null)

	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const spentByCategory = useMemo(
		() => buildSpentByCategoryMap(calculateCategoryExpenses(transactions, categories, plannings)),
		[transactions, categories, plannings]
	)

	const handleOpenCreate = useCallback(() => {
		setEditingPlanning(null)
		setIsFormOpen(true)
	}, [])

	const handleOpenEdit = useCallback((planning: Planning) => {
		setEditingPlanning(planning)
		setIsFormOpen(true)
	}, [])

	const handleCloseForm = useCallback(() => {
		setEditingPlanning(null)
		setIsFormOpen(false)
	}, [])

	return (
		<>
			<ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-4 pb-28">
				<View className="flex-row justify-end">
					<Button onPress={handleOpenCreate}>
						<Plus size={16} color="#ffffff" />
						<Text className="text-sm font-medium text-primary-foreground">Novo planejamento</Text>
					</Button>
				</View>

				{showDelayedSkeleton ? (
					<View className="gap-3">
						<Skeleton className="h-24 w-full rounded-xl" />
						<Skeleton className="h-24 w-full rounded-xl" />
						<Skeleton className="h-24 w-full rounded-xl" />
					</View>
				) : !plannings || plannings.length === 0 ? (
					<View className="items-center justify-center rounded-xl border border-dashed border-border py-12">
						<Text className="text-sm text-muted-foreground">Nenhum planejamento encontrado</Text>
					</View>
				) : (
					<View className="gap-3">
						{plannings.map((item) => (
							<PlanningCard
								key={item.id ?? `${item.categoryId}-${item.month}-${item.year}`}
								plan={item}
								spent={spentByCategory.get(item.categoryId) ?? 0}
								onEdit={handleOpenEdit}
							/>
						))}
					</View>
				)}
			</ScrollView>

			<PlanningFormModal
				open={isFormOpen}
				planning={editingPlanning}
				onOpenChange={(open) => {
					setIsFormOpen(open)
					if (!open) setEditingPlanning(null)
				}}
				onClose={handleCloseForm}
			/>
		</>
	)
}
