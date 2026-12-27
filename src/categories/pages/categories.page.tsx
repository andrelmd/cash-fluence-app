import { useCallback, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { Button } from "../../components/ui/button.component"
import { CardList } from "../../components/ui/card-list.component"
import { Input } from "../../components/ui/input.component"
import { usePeriodFilterContext } from "../../contexts/period-filter.context"
import { calculateCategoryExpenses } from "../../helpers/category-expense-calculation.helper"
import { useFetchCategories } from "../../hooks/use-fetch-categories.hook"
import { useFetchPlanningsByPeriod } from "../../hooks/use-fetch-plannings-by-period.hook"
import { useFetchTransactions } from "../../hooks/use-fetch-transactions.hook"
import { TransactionFilterType } from "../../transactions/constants/transaction-filter-type.constants"
import { CategoryCard } from "../components/category-card.component"
import { CategoryForm } from "../components/category-form.component"
import { Category } from "../entities/category.model"
import { buildSpentByCategoryMap } from "../helpers/build-spent-by-category-map.helper"
import { filterCategories } from "../helpers/filter-categories.helper"

export const Categories = () => {
	const { month, year, startDate, endDate } = usePeriodFilterContext()
	const { data: transactions } = useFetchTransactions({
		startDate,
		endDate,
		filterType: TransactionFilterType.DUE_DATE,
	})
	const { data: plannings } = useFetchPlanningsByPeriod({ month, year })
	const { data, isLoading } = useFetchCategories()

	const { register, control } = useForm<{ search: string }>({
		defaultValues: { search: "" },
	})
	const search = useWatch({ control, name: "search" })

	const [isFormOpen, setIsFormOpen] = useState(false)
	const [category, setCategory] = useState<Category | null>(null)

	const spentByCategory = useMemo(
		() => buildSpentByCategoryMap(calculateCategoryExpenses(transactions, data, plannings)),
		[transactions, data, plannings]
	)

	const filteredCategories = useMemo(() => filterCategories(data, search), [data, search])

	const handleOnEdit = useCallback((category: Category) => {
		setCategory(category)
		setIsFormOpen(true)
	}, [])

	const handleOnClose = useCallback(() => {
		setCategory(null)
		setIsFormOpen(false)
	}, [])

	const handleOnOpen = useCallback(() => {
		setIsFormOpen(true)
	}, [])

	return (
		<>
			<div className="flex flex-1 flex-col gap-4 overflow-auto">
				<div className="flex items-center justify-between gap-4">
					<Input
						className="max-w-sm"
						placeholder="Buscar categoria..."
						aria-label="Buscar categoria"
						{...register("search")}
					/>
					<Button onClick={handleOnOpen}>Nova categoria</Button>
				</div>
				<div className="overflow-auto flex-1 flex p-4">
					<CardList
						isLoading={isLoading}
						data={filteredCategories}
						noContentText={
							search?.trim() ? "Nenhuma categoria corresponde à busca" : "Nenhuma categoria encontrada"
						}
						render={(item) => (
							<CategoryCard
								category={item}
								spent={item.id !== undefined ? (spentByCategory.get(item.id) ?? 0) : 0}
								key={item.id}
								onEdit={handleOnEdit}
							/>
						)}
					/>
				</div>
			</div>
			<CategoryForm category={category} open={isFormOpen} onOpenChange={setIsFormOpen} onClose={handleOnClose} />
		</>
	)
}
