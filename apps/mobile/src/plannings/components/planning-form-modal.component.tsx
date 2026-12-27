import { currencyMask, getErrorMessage, Planning, type SelectFieldOptions } from "@cash-fluence/core"
import { useFetchCategories, usePeriodFilterContext, useUpdatePlanning } from "@cash-fluence/core/react"
import { zodResolver } from "@hookform/resolvers/zod"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { X } from "lucide-react-native"
import { useEffect, useMemo } from "react"
import { Controller, useForm } from "react-hook-form"
import { Modal, Pressable, ScrollView, Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { CurrencyField } from "../../components/ui/currency-field.component"
import { SelectSheet } from "../../components/ui/select-sheet.component"
import { TextField } from "../../components/ui/text-field.component"
import { planningFormSchema, type PlanningFormInput, type PlanningFormOutput } from "../schemas/planning-form.schema"

export interface PlanningFormModalProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	planning: Planning | null
	onClose?: () => void
}

const buildDefaultValues = (
	planning: Planning | null,
	defaultMonth: number,
	defaultYear: number
): PlanningFormInput => ({
	id: planning?.id,
	amount: currencyMask(planning?.amount),
	categoryId: planning?.categoryId !== undefined ? String(planning.categoryId) : "",
	month: planning?.month !== undefined ? String(planning.month) : String(defaultMonth),
	year: planning?.year !== undefined ? String(planning.year) : String(defaultYear),
})

export const PlanningFormModal = ({ open, onOpenChange, planning, onClose }: PlanningFormModalProps) => {
	const { month: contextMonth, year: contextYear } = usePeriodFilterContext()
	const { data: categories } = useFetchCategories()
	const { mutateAsync: updatePlanning, isPending } = useUpdatePlanning()

	const {
		control,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<PlanningFormInput, unknown, PlanningFormOutput>({
		resolver: zodResolver(planningFormSchema),
		defaultValues: buildDefaultValues(planning, contextMonth, contextYear),
	})

	const categoryOptions = useMemo<SelectFieldOptions[]>(() => {
		if (!categories) return []
		return categories
			.filter((category) => category.id !== undefined)
			.map((category) => ({
				label: category.name,
				value: String(category.id),
			}))
	}, [categories])

	const monthOptions = useMemo<SelectFieldOptions[]>(
		() =>
			Array.from({ length: 12 }, (_, index) => ({
				label: dayjs().locale("pt-br").date(1).month(index).format("MMMM"),
				value: String(index),
			})),
		[]
	)

	useEffect(() => {
		if (open) {
			reset(buildDefaultValues(planning, contextMonth, contextYear))
		}
	}, [open, planning, contextMonth, contextYear, reset])

	const isEditing = planning !== null
	const isBusy = isSubmitting || isPending

	const handleClose = () => {
		if (isBusy) return
		onOpenChange(false)
		onClose?.()
	}

	const onSubmit = async (data: PlanningFormOutput) => {
		try {
			await updatePlanning(
				new Planning({
					id: data.id,
					amount: data.amount,
					categoryId: data.categoryId,
					month: data.month,
					year: data.year,
				})
			)
			toast.success("Planejamento salvo com sucesso")
			onOpenChange(false)
			onClose?.()
		} catch (error) {
			toast.error(getErrorMessage(error))
		}
	}

	if (!open) return null

	return (
		<Modal visible={open} transparent animationType="slide" onRequestClose={handleClose}>
			<View className="flex-1 justify-end bg-black/50">
				<View className="max-h-[85%] rounded-t-2xl border-t border-border bg-card p-5">
					<View className="mb-3 flex-row items-start justify-between gap-3">
						<View className="flex-1">
							<Text className="text-lg font-semibold text-card-foreground">
								{isEditing ? "Editar planejamento" : "Novo planejamento"}
							</Text>
							<Text className="mt-0.5 text-xs text-muted-foreground">
								Crie um novo planejamento para seus gastos.
							</Text>
						</View>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel="Fechar formulário de planejamento"
							disabled={isBusy}
							onPress={handleClose}
							className="rounded-lg p-1.5"
						>
							<X size={20} color="#737373" />
						</Pressable>
					</View>

					<ScrollView className="mb-4" keyboardShouldPersistTaps="handled">
						<View className="gap-4 pb-2">
							<Controller
								control={control}
								name="amount"
								render={({ field }) => (
									<CurrencyField
										label="Valor planejado (R$)"
										value={field.value ?? ""}
										onChangeText={field.onChange}
										error={errors.amount?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="categoryId"
								render={({ field }) => (
									<SelectSheet
										label="Categoria"
										placeholder="Selecione uma categoria"
										value={field.value ? String(field.value) : null}
										options={categoryOptions}
										onValueChange={field.onChange}
										error={errors.categoryId?.message}
									/>
								)}
							/>

							<View className="flex-row gap-3">
								<View className="flex-1">
									<Controller
										control={control}
										name="month"
										render={({ field }) => (
											<SelectSheet
												label="Mês"
												value={
													field.value !== undefined && field.value !== null
														? String(field.value)
														: null
												}
												options={monthOptions}
												capitalizeValue
												onValueChange={field.onChange}
												error={errors.month?.message}
											/>
										)}
									/>
								</View>
								<View className="flex-1">
									<Controller
										control={control}
										name="year"
										render={({ field }) => (
											<TextField
												label="Ano"
												keyboardType="numeric"
												value={
													field.value !== undefined && field.value !== null
														? String(field.value)
														: ""
												}
												onChangeText={(text) => field.onChange(text.replace(/\D/g, ""))}
												error={errors.year?.message}
											/>
										)}
									/>
								</View>
							</View>
						</View>
					</ScrollView>

					<View className="flex-row justify-end gap-2.5">
						<Button variant="outline" disabled={isBusy} onPress={handleClose}>
							Fechar
						</Button>
						<Button loading={isBusy} disabled={isBusy} onPress={() => void handleSubmit(onSubmit)()}>
							Salvar
						</Button>
					</View>
				</View>
			</View>
		</Modal>
	)
}
