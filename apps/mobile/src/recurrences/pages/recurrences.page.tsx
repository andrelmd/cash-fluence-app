import { type Recurrence } from "@cash-fluence/core"
import { useDelayedLoading, useFetchRecurrences } from "@cash-fluence/core/react"
import { Plus } from "lucide-react-native"
import { useCallback, useState } from "react"
import { ScrollView, Text, View } from "react-native"
import { Button } from "../../components/ui/button.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { RecurrenceCard } from "../components/recurrence-card.component"
import { RecurrenceFormModal } from "../components/recurrence-form-modal.component"

export const RecurrencesPage = () => {
	const { data: recurrences, isLoading } = useFetchRecurrences()
	const [isFormOpen, setIsFormOpen] = useState(false)
	const [editingRecurrence, setEditingRecurrence] = useState<Recurrence | null>(null)

	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const handleOpenCreate = useCallback(() => {
		setEditingRecurrence(null)
		setIsFormOpen(true)
	}, [])

	const handleOpenEdit = useCallback((recurrence: Recurrence) => {
		setEditingRecurrence(recurrence)
		setIsFormOpen(true)
	}, [])

	const handleCloseForm = useCallback(() => {
		setEditingRecurrence(null)
		setIsFormOpen(false)
	}, [])

	return (
		<>
			<ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-4 pb-28">
				<View className="flex-row justify-end">
					<Button onPress={handleOpenCreate}>
						<Plus size={16} color="#ffffff" />
						<Text className="text-sm font-medium text-primary-foreground">Nova recorrência</Text>
					</Button>
				</View>

				{showDelayedSkeleton ? (
					<View className="gap-3">
						<Skeleton className="h-24 w-full rounded-xl" />
						<Skeleton className="h-24 w-full rounded-xl" />
						<Skeleton className="h-24 w-full rounded-xl" />
					</View>
				) : !recurrences || recurrences.length === 0 ? (
					<View className="items-center justify-center rounded-xl border border-dashed border-border py-12">
						<Text className="text-sm text-muted-foreground">Nenhuma recorrência encontrada</Text>
					</View>
				) : (
					<View className="gap-3">
						{recurrences.map((item) => (
							<RecurrenceCard
								key={item.id ?? `${item.description}-${item.dueDate.valueOf()}`}
								recurrence={item}
								onEdit={handleOpenEdit}
							/>
						))}
					</View>
				)}
			</ScrollView>

			<RecurrenceFormModal
				open={isFormOpen}
				recurrence={editingRecurrence}
				onOpenChange={(open) => {
					setIsFormOpen(open)
					if (!open) setEditingRecurrence(null)
				}}
				onClose={handleCloseForm}
			/>
		</>
	)
}
