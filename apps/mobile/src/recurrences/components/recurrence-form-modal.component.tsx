import {
	currencyMask,
	getErrorMessage,
	Recurrence,
	Transaction,
	TransactionType,
	type SelectFieldOptions,
} from "@cash-fluence/core"
import {
	useFetchCategories,
	useOptionalSync,
	useUpdateRecurrence,
	useUpdateTransaction,
} from "@cash-fluence/core/react"
import { zodResolver } from "@hookform/resolvers/zod"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { X } from "lucide-react-native"
import { useEffect, useMemo } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Modal, Pressable, ScrollView, Switch, Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { CurrencyField } from "../../components/ui/currency-field.component"
import { MultiSelectSheet, type MultiSelectSheetOption } from "../../components/ui/multi-select-sheet.component"
import { SelectSheet } from "../../components/ui/select-sheet.component"
import { TextField } from "../../components/ui/text-field.component"
import {
	recurrenceFormSchema,
	type RecurrenceFormInput,
	type RecurrenceFormOutput,
} from "../schemas/recurrence-form.schema"

export interface RecurrenceFormModalProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	recurrence: Recurrence | null
	onClose?: () => void
}

const RECURRENCE_TYPE_OPTIONS: SelectFieldOptions[] = [
	{ label: "Entrada", value: String(TransactionType.INCOME) },
	{ label: "Saída", value: String(TransactionType.EXPENSE) },
]

const buildDefaultValues = (recurrence: Recurrence | null, defaultOwnerName = ""): RecurrenceFormInput => ({
	id: recurrence?.id ?? null,
	type: recurrence ? String(recurrence.type) : String(TransactionType.EXPENSE),
	amount: currencyMask(recurrence?.amount),
	description: recurrence?.description ?? "",
	createdBy: recurrence ? (recurrence.createdBy ?? "") : defaultOwnerName,
	categoryIds: recurrence?.categoryIds ?? [],
	month: recurrence?.dueDate ? String(recurrence.dueDate.month()) : String(dayjs().month()),
	day: recurrence?.dueDate ? String(recurrence.dueDate.date()) : String(dayjs().date()),
	createTransaction: false,
})

export const RecurrenceFormModal = ({ open, onOpenChange, recurrence, onClose }: RecurrenceFormModalProps) => {
	const { data: categories } = useFetchCategories()
	const { mutateAsync: updateRecurrence, isPending: isUpdatingRecurrence } = useUpdateRecurrence()
	const { mutateAsync: createTransaction, isPending: isCreatingTransaction } = useUpdateTransaction()
	const sync = useOptionalSync()
	const defaultOwnerName = sync?.status.deviceState?.ownerName ?? ""

	const {
		control,
		handleSubmit,
		reset,
		setValue,
		getValues,
		formState: { errors, isSubmitting },
	} = useForm<RecurrenceFormInput, unknown, RecurrenceFormOutput>({
		resolver: zodResolver(recurrenceFormSchema),
		defaultValues: buildDefaultValues(recurrence, defaultOwnerName),
	})

	const watchedMonth = useWatch({ control, name: "month" })

	const categoryOptions = useMemo<MultiSelectSheetOption[]>(() => {
		if (!categories) return []
		return categories
			.filter((category) => category.id !== undefined)
			.map((category) => ({
				value: String(category.id),
				label: category.name,
				color: category.color,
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

	const dayOptions = useMemo<SelectFieldOptions[]>(() => {
		const monthIndex = Number(watchedMonth)
		const safeMonth = Number.isFinite(monthIndex) ? monthIndex : dayjs().month()
		const daysInMonth = dayjs().date(1).month(safeMonth).daysInMonth()

		return Array.from({ length: daysInMonth }, (_, index) => ({
			label: String(index + 1),
			value: String(index + 1),
		}))
	}, [watchedMonth])

	useEffect(() => {
		if (open) {
			reset(buildDefaultValues(recurrence, defaultOwnerName))
		} else {
			reset(buildDefaultValues(null, defaultOwnerName))
		}
	}, [open, recurrence, defaultOwnerName, reset])

	const isEditing = recurrence !== null
	const isBusy = isSubmitting || isUpdatingRecurrence || isCreatingTransaction

	const handleClose = () => {
		if (isBusy) return
		reset(buildDefaultValues(null))
		onOpenChange(false)
		onClose?.()
	}

	const onSubmit = async (data: RecurrenceFormOutput) => {
		try {
			const dueDate = dayjs().date(1).month(data.month).date(data.day).startOf("day")

			if (!isEditing && data.createTransaction) {
				await createTransaction({
					transaction: new Transaction({
						amount: data.amount,
						description: data.description,
						type: data.type as TransactionType,
						categoryIds: data.categoryIds,
						createdBy: data.createdBy ?? null,
						dueDate,
					}),
					saveInInstallments: false,
				})
			}

			await updateRecurrence(
				new Recurrence({
					id: data.id,
					amount: data.amount,
					createdBy: data.createdBy ?? null,
					description: data.description,
					type: data.type as TransactionType,
					categoryIds: data.categoryIds,
					dueDate,
					...(recurrence
						? {
								createDate: recurrence.createDate,
								nextExecutionDate: recurrence.nextExecutionDate,
							}
						: {}),
				})
			)

			toast.success("Recorrência salva com sucesso")
			reset(buildDefaultValues(null))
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
								{isEditing ? "Editar recorrência" : "Nova recorrência"}
							</Text>
							<Text className="mt-0.5 text-xs text-muted-foreground">
								Crie uma nova recorrência ou edite uma já existente.
							</Text>
						</View>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel="Fechar formulário de recorrência"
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
								name="type"
								render={({ field }) => (
									<SelectSheet
										label="Tipo"
										placeholder="Tipo de recorrência"
										value={
											field.value !== undefined && field.value !== null
												? String(field.value)
												: null
										}
										options={RECURRENCE_TYPE_OPTIONS}
										onValueChange={field.onChange}
										error={errors.type?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="amount"
								render={({ field }) => (
									<CurrencyField
										label="Valor (R$)"
										value={field.value ?? ""}
										onChangeText={field.onChange}
										error={errors.amount?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="description"
								render={({ field }) => (
									<TextField
										label="Descrição"
										placeholder="Ex.: Aluguel"
										value={field.value}
										onChangeText={field.onChange}
										error={errors.description?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="createdBy"
								render={({ field }) => (
									<TextField
										label="Feito por (opcional)"
										placeholder="Ex.: André ou Jessica"
										value={field.value ?? ""}
										onChangeText={field.onChange}
										error={errors.createdBy?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="categoryIds"
								render={({ field }) => (
									<MultiSelectSheet
										label="Categorias"
										placeholder="Selecione categorias"
										values={(field.value ?? []).map(String)}
										options={categoryOptions}
										onValuesChange={(values) => field.onChange(values.map(Number))}
										error={errors.categoryIds?.message}
									/>
								)}
							/>

							<View className="flex-row gap-3">
								<View className="flex-1">
									<Controller
										control={control}
										name="day"
										render={({ field }) => (
											<SelectSheet
												label="Dia"
												placeholder="Dia"
												value={
													field.value !== undefined && field.value !== null
														? String(field.value)
														: null
												}
												options={dayOptions}
												onValueChange={field.onChange}
												error={errors.day?.message}
											/>
										)}
									/>
								</View>
								<View className="flex-1">
									<Controller
										control={control}
										name="month"
										render={({ field }) => (
											<SelectSheet
												label="Mês"
												placeholder="Mês"
												value={
													field.value !== undefined && field.value !== null
														? String(field.value)
														: null
												}
												options={monthOptions}
												capitalizeValue
												onValueChange={(value) => {
													field.onChange(value)
													const nextMonth = Number(value)
													const maxDays = dayjs().date(1).month(nextMonth).daysInMonth()
													const currentDay = Number(getValues("day"))
													if (Number.isFinite(currentDay) && currentDay > maxDays) {
														setValue("day", String(maxDays), { shouldValidate: true })
													}
												}}
												error={errors.month?.message}
											/>
										)}
									/>
								</View>
							</View>

							{!isEditing ? (
								<View className="flex-row items-center justify-between py-1">
									<Text className="text-sm font-medium text-foreground">Gerar transação agora</Text>
									<Controller
										control={control}
										name="createTransaction"
										render={({ field }) => (
											<Switch
												accessibilityLabel="Gerar transação agora"
												value={Boolean(field.value)}
												onValueChange={field.onChange}
											/>
										)}
									/>
								</View>
							) : null}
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
