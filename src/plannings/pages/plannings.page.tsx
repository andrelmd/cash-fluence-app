import { useCallback, useState } from "react"
import { Button } from "../../components/ui/button.component"
import { CardList } from "../../components/ui/card-list.component"
import { DateFilter } from "../../components/ui/date-filter.component"
import { usePeriodFilterContext } from "../../contexts/period-filter.context"
import { useFetchPlanningsByPeriod } from "../../hooks/use-fetch-plannings-by-period.hook"
import { PlanningCard } from "../components/planning-card.component"
import { PlanningForm } from "../components/planning-form.component"
import { Planning } from "../entities/planning.model"

export const Plannings = () => {
	const [isFormOpen, setIsFormOpen] = useState(false)
	const [planning, setPlanning] = useState<Planning | null>(null)
	const { month, year } = usePeriodFilterContext()

	const { data, isLoading } = useFetchPlanningsByPeriod({ month, year })

	const handleOnEdit = useCallback((planning: Planning) => {
		setPlanning(planning)
		setIsFormOpen(true)
	}, [])

	const handleOnClose = useCallback(() => {
		setPlanning(null)
		setIsFormOpen(false)
	}, [])

	const handleOnOpen = useCallback(() => {
		setIsFormOpen(true)
	}, [])

	return (
		<>
			<div className="flex flex-1 flex-col gap-4 overflow-auto">
				<div className="flex items-center justify-between">
					<DateFilter />

					<Button onClick={handleOnOpen}>Novo planejamento</Button>
				</div>
				<div className="overflow-auto flex-1 flex p-4">
					<CardList
						isLoading={isLoading}
						data={data}
						noContentText="Nenhum planejamento encontrado"
						render={(item) => <PlanningCard plan={item} key={item.id} onEdit={handleOnEdit} />}
					/>
				</div>
			</div>
			<PlanningForm planning={planning} open={isFormOpen} onOpenChange={setIsFormOpen} onClose={handleOnClose} />
		</>
	)
}
