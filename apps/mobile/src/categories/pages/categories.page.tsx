import {
	buildSpentByCategoryMap,
	calculateCategoryExpenses,
	filterCategories,
	TransactionFilterType,
	type Category,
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
import { TextField } from "../../components/ui/text-field.component"
import { CategoryCard } from "../components/category-card.component"
import { CategoryFormModal } from "../components/category-form-modal.component"

export const CategoriesPage = () => {
	const { month, year, startDate, endDate } = usePeriodFilterContext()
	const { data: transactions } = useFetchTransactions({
		startDate,
		endDate,
		filterType: TransactionFilterType.DUE_DATE,
	})
	const { data: plannings } = useFetchPlanningsByPeriod({ month, year })
	const { data: categories, isLoading } = useFetchCategories()

	const [search, setSearch] = useState("")
	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingCategory, setEditingCategory] = useState<Category | null>(null)

	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const spentByCategory = useMemo(
		() => buildSpentByCategoryMap(calculateCategoryExpenses(transactions, categories, plannings)),
		[transactions, categories, plannings]
	)

	const filteredCategories = useMemo(() => filterCategories(categories, search), [categories, search])

	const handleOpenCreate = useCallback(() => {
		setEditingCategory(null)
		setIsFormOpen(true)
	}, [])

	const handleOpenEdit = useCallback((category: Category) => {
		setEditingCategory(category)
		setIsFormOpen(true)
	}, [])

	const handleCloseForm = useCallback(() => {
		setEditingCategory(null)
		setIsFormOpen(false)
	}, [])

	return (
		<>
			<ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-4 pb-28">
				<View className="flex-row items-center gap-2">
					<TextField
						containerClassName="flex-1"
						accessibilityLabel="Buscar categoria"
						placeholder="Buscar categoria..."
						value={search}
						onChangeText={setSearch}
					/>
					<Button onPress={handleOpenCreate}>
						<Plus size={16} color="#ffffff" />
						<Text className="text-sm font-medium text-primary-foreground">Nova categoria</Text>
					</Button>
				</View>

				{showDelayedSkeleton ? (
					<View className="gap-3">
						<Skeleton className="h-24 w-full rounded-xl" />
						<Skeleton className="h-24 w-full rounded-xl" />
						<Skeleton className="h-24 w-full rounded-xl" />
					</View>
				) : filteredCategories.length === 0 ? (
					<View className="items-center justify-center rounded-xl border border-dashed border-border py-12">
						<Text className="text-sm text-muted-foreground">
							{search.trim() ? "Nenhuma categoria corresponde à busca" : "Nenhuma categoria encontrada"}
						</Text>
					</View>
				) : (
					<View className="gap-3">
						{filteredCategories.map((item) => (
							<CategoryCard
								key={item.id ?? item.name}
								category={item}
								spent={item.id !== undefined ? (spentByCategory.get(item.id) ?? 0) : 0}
								onEdit={handleOpenEdit}
							/>
						))}
					</View>
				)}
			</ScrollView>

			<CategoryFormModal
				open={isFormOpen}
				category={editingCategory}
				onOpenChange={(open) => {
					setIsFormOpen(open)
					if (!open) setEditingCategory(null)
				}}
				onClose={handleCloseForm}
			/>
		</>
	)
}
