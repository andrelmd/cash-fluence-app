import { Category, colors, currencyMask, getErrorMessage, type Color } from "@cash-fluence/core"
import { useUpdateCategory } from "@cash-fluence/core/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, X } from "lucide-react-native"
import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { Modal, Pressable, ScrollView, Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { CurrencyField } from "../../components/ui/currency-field.component"
import { TextField } from "../../components/ui/text-field.component"
import { CATEGORY_COLOR_MAP } from "../../constants/category-colors.constants"
import { categoryFormSchema, type CategoryFormInput, type CategoryFormOutput } from "../schemas/category-form.schema"

export interface CategoryFormModalProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	category: Category | null
	onClose?: () => void
}

const buildDefaultValues = (category: Category | null): CategoryFormInput => ({
	id: category?.id,
	name: category?.name ?? "",
	monthlyLimit: currencyMask(category?.monthlyLimit),
	color: (category?.color ?? "") as Color,
})

export const CategoryFormModal = ({ open, onOpenChange, category, onClose }: CategoryFormModalProps) => {
	const { mutateAsync: updateCategory, isPending } = useUpdateCategory()

	const {
		control,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<CategoryFormInput, unknown, CategoryFormOutput>({
		resolver: zodResolver(categoryFormSchema),
		defaultValues: buildDefaultValues(category),
	})

	useEffect(() => {
		if (open) {
			reset(buildDefaultValues(category))
		}
	}, [open, category, reset])

	const isEditing = category !== null
	const isBusy = isSubmitting || isPending

	const handleClose = () => {
		if (isBusy) return
		onOpenChange(false)
		onClose?.()
	}

	const onSubmit = async (data: CategoryFormOutput) => {
		try {
			await updateCategory(
				new Category({
					id: data.id,
					name: data.name,
					color: data.color,
					monthlyLimit: data.monthlyLimit,
				})
			)
			toast.success("Categoria salva com sucesso")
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
								{isEditing ? "Editar categoria" : "Nova categoria"}
							</Text>
							<Text className="mt-0.5 text-xs text-muted-foreground">
								Crie uma nova categoria para suas transações.
							</Text>
						</View>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel="Fechar formulário de categoria"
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
								name="name"
								render={({ field }) => (
									<TextField
										label="Nome"
										placeholder="Ex.: Alimentação"
										value={field.value}
										onChangeText={field.onChange}
										error={errors.name?.message}
									/>
								)}
							/>

							<Controller
								control={control}
								name="monthlyLimit"
								render={({ field }) => (
									<CurrencyField
										label="Limite mensal (R$)"
										value={field.value ?? ""}
										onChangeText={field.onChange}
										error={errors.monthlyLimit?.message}
									/>
								)}
							/>

							<View className="gap-2">
								<Text className="text-sm font-medium text-foreground">Cor</Text>
								<Controller
									control={control}
									name="color"
									render={({ field }) => (
										<View className="flex-row flex-wrap gap-2.5">
											{colors.map((colorItem) => {
												const isSelected = field.value === colorItem
												const colorEntry = CATEGORY_COLOR_MAP[colorItem]
												return (
													<Pressable
														key={colorItem}
														accessibilityRole="button"
														accessibilityLabel={`Cor ${colorItem}`}
														accessibilityState={{ selected: isSelected }}
														onPress={() => field.onChange(colorItem)}
														className={[
															"h-10 w-10 items-center justify-center rounded-full border-2",
															isSelected ? "border-foreground" : "border-transparent",
														].join(" ")}
														style={{ backgroundColor: colorEntry.hex }}
													>
														{isSelected ? <Check size={16} color="#ffffff" /> : null}
													</Pressable>
												)
											})}
										</View>
									)}
								/>
								{errors.color?.message ? (
									<Text className="text-xs text-destructive">{errors.color.message}</Text>
								) : null}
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
