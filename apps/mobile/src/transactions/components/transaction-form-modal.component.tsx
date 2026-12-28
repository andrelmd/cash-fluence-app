import {
	currencyMask,
	getErrorMessage,
	Transaction,
	TransactionType,
	type SelectFieldOptions,
} from "@cash-fluence/core"
import { useFetchCategories, useOptionalSync, useUpdateTransaction } from "@cash-fluence/core/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { X } from "lucide-react-native"
import { useEffect, useMemo } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Modal, Pressable, ScrollView, Switch, Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { CurrencyField } from "../../components/ui/currency-field.component"
import { DatePickerField } from "../../components/ui/date-picker-field.component"
import { MultiSelectSheet, type MultiSelectSheetOption } from "../../components/ui/multi-select-sheet.component"
import { SelectSheet } from "../../components/ui/select-sheet.component"
import { TextField } from "../../components/ui/text-field.component"
import {
	transactionFormSchema,
	type TransactionFormInput,
	type TransactionFormOutput,
} from "../schemas/transaction-form.schema"

export interface TransactionFormModalProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	transaction: Transaction | null
	onClose?: () => void
}

const TRANSACTION_TYPE_OPTIONS: SelectFieldOptions[] = [
	{ label: "Entrada", value: String(TransactionType.INCOME) },
	{ label: "Saída", value: String(TransactionType.EXPENSE) },
]

const PAYMENT_METHOD_OPTIONS: SelectFieldOptions[] = [
	{ label: "PIX", value: "PIX" },
	{ label: "Cartão de Crédito", value: "Cartão de crédito" },
	{ label: "Cartão de Débito", value: "Cartão de débito" },
	{ label: "Boleto", value: "Boleto" },
]

const PAYMENT_MODE_OPTIONS: SelectFieldOptions[] = [
	{ label: "À vista", value: "false" },
	{ label: "Parcelado", value: "true" },
]

const buildDefaultValues = (transaction: Transaction | null, defaultOwnerName = ""): TransactionFormInput => ({
	id: transaction?.id ?? null,
	type: transaction ? String(transaction.type) : String(TransactionType.EXPENSE),
	amount: currencyMask(transaction?.amount),
	description: transaction?.description ?? "",
	categoryIds: transaction?.categoryIds ?? [],
	paymentMethod: transaction?.paymentMethod ?? null,
	createdBy: transaction ? (transaction.createdBy ?? "") : defaultOwnerName,
	createDate: transaction?.createDate?.toDate() ?? new Date(),
	dueDate: transaction?.dueDate?.toDate() ?? new Date(),
	isPaid: Boolean(transaction?.paymentDate),
	paymentDate: transaction?.paymentDate?.toDate() ?? null,
	isInstallment: false,
	installments: null,
	currentInstallment: null,
})

export const TransactionFormModal = ({ open, onOpenChange, transaction, onClose }: TransactionFormModalProps) => {
	const { data: categories } = useFetchCategories()
	const { mutateAsync: updateTransaction, isPending } = useUpdateTransaction()
	const sync = useOptionalSync()
	const defaultOwnerName = sync?.status.deviceState?.ownerName ?? ""

	const {
		control,
		handleSubmit,
		reset,
		setValue,
		getValues,
		formState: { errors, isSubmitting },
	} = useForm<TransactionFormInput, unknown, TransactionFormOutput>({
		resolver: zodResolver(transactionFormSchema),
		defaultValues: buildDefaultValues(transaction, defaultOwnerName),
	})

	const isEditing = transaction !== null
	const isInstallment = useWatch({ control, name: "isInstallment" })
	const isPaid = useWatch({ control, name: "isPaid" })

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

	useEffect(() => {
		if (open) {
			reset(buildDefaultValues(transaction, defaultOwnerName))
		}
	}, [open, transaction, defaultOwnerName, reset])

	const isBusy = isSubmitting || isPending

	const handleClose = () => {
		if (isBusy) return
		onOpenChange(false)
		onClose?.()
	}

	const onSubmit = async (data: TransactionFormOutput) => {
		try {
			const nextTransaction = new Transaction({
				id: data.id,
				type: data.type as TransactionType,
				amount: data.amount,
				description: data.description,
				categoryIds: data.categoryIds,
				paymentMethod: data.paymentMethod ?? null,
				createdBy: data.createdBy ?? null,
				createDate: data.createDate,
				dueDate: data.dueDate,
				paymentDate: data.isPaid ? data.paymentDate : null,
				installmentCode: isEditing ? transaction.installmentCode : null,
				installments: isEditing ? transaction.installments : data.isInstallment ? data.installments : null,
				currentInstallment: isEditing
					? transaction.currentInstallment
					: data.isInstallment
						? data.currentInstallment
						: null,
			})

			await updateTransaction({
				transaction: nextTransaction,
				saveInInstallments: !isEditing && data.isInstallment,
			})
			toast.success("Transação salva com sucesso")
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
				<View className="max-h-[90%] rounded-t-2xl border-t border-border bg-card p-5">
					<View className="mb-3 flex-row items-start justify-between gap-3">
						<View className="flex-1">
							<Text className="text-lg font-semibold text-card-foreground">
								{isEditing ? "Editar transação" : "Nova transação"}
							</Text>
							<Text className="mt-0.5 text-xs text-muted-foreground">
								Crie uma nova entrada ou saída para suas transações.
							</Text>
						</View>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel="Fechar formulário de transação"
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
										placeholder="Tipo de transação"
										value={
											field.value !== undefined && field.value !== null
												? String(field.value)
												: null
										}
										options={TRANSACTION_TYPE_OPTIONS}
										onValueChange={field.onChange}
										error={errors.type?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="description"
								render={({ field }) => (
									<TextField
										label="Descrição"
										placeholder="Ex.: Supermercado"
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
								name="paymentMethod"
								render={({ field }) => (
									<SelectSheet
										label="Meio de pagamento"
										placeholder="Selecione um meio de pagamento"
										value={field.value ?? null}
										options={PAYMENT_METHOD_OPTIONS}
										onValueChange={field.onChange}
										allowClear
										clearLabel="Limpar meio de pagamento"
										onClear={() => field.onChange(null)}
										error={errors.paymentMethod?.message}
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

							<Controller
								control={control}
								name="createDate"
								render={({ field }) => (
									<DatePickerField
										label="Data da transação"
										value={field.value}
										onChange={field.onChange}
										error={errors.createDate?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="dueDate"
								render={({ field }) => (
									<DatePickerField
										label="Data de vencimento"
										value={field.value}
										onChange={field.onChange}
										error={errors.dueDate?.message}
									/>
								)}
							/>

							{!isEditing ? (
								<Controller
									control={control}
									name="isInstallment"
									render={({ field }) => (
										<SelectSheet
											label="Forma de pagamento"
											value={String(Boolean(field.value))}
											options={PAYMENT_MODE_OPTIONS}
											onValueChange={(value) => {
												const nextIsInstallment = value === "true"
												field.onChange(nextIsInstallment)
												if (!nextIsInstallment) {
													setValue("installments", null)
													setValue("currentInstallment", null)
												}
											}}
										/>
									)}
								/>
							) : null}

							{!isEditing && isInstallment ? (
								<View className="gap-4">
									<Controller
										control={control}
										name="amount"
										render={({ field }) => (
											<CurrencyField
												label="Valor da parcela"
												value={field.value ?? ""}
												onChangeText={field.onChange}
												error={errors.amount?.message}
											/>
										)}
									/>

									<View className="flex-row gap-3">
										<View className="flex-1">
											<Controller
												control={control}
												name="installments"
												render={({ field }) => (
													<TextField
														label="Quantidade de parcelas"
														keyboardType="numeric"
														value={field.value ? String(field.value) : ""}
														onChangeText={(text) => field.onChange(text.replace(/\D/g, ""))}
														error={errors.installments?.message}
													/>
												)}
											/>
										</View>
										<View className="flex-1">
											<Controller
												control={control}
												name="currentInstallment"
												render={({ field }) => (
													<TextField
														label="Parcela atual"
														keyboardType="numeric"
														value={field.value ? String(field.value) : ""}
														onChangeText={(text) => field.onChange(text.replace(/\D/g, ""))}
														error={errors.currentInstallment?.message}
													/>
												)}
											/>
										</View>
									</View>
								</View>
							) : (
								<Controller
									control={control}
									name="amount"
									render={({ field }) => (
										<CurrencyField
											label="Valor da transação"
											value={field.value ?? ""}
											onChangeText={field.onChange}
											error={errors.amount?.message}
										/>
									)}
								/>
							)}

							<View className="flex-row items-center justify-between py-1">
								<Text className="text-sm font-medium text-foreground">Transação Paga</Text>
								<Controller
									control={control}
									name="isPaid"
									render={({ field }) => (
										<Switch
											accessibilityLabel="Transação Paga"
											value={field.value}
											onValueChange={(checked) => {
												field.onChange(checked)
												setValue(
													"paymentDate",
													checked ? (getValues("paymentDate") ?? new Date()) : null,
													{ shouldValidate: true }
												)
											}}
										/>
									)}
								/>
							</View>

							{isPaid ? (
								<Controller
									control={control}
									name="paymentDate"
									render={({ field }) => (
										<DatePickerField
											label="Data do pagamento"
											value={field.value ?? new Date()}
											onChange={field.onChange}
											error={errors.paymentDate?.message}
										/>
									)}
								/>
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
