import { type SelectFieldOptions } from "@cash-fluence/core"
import { Check, ChevronDown, X } from "lucide-react-native"
import { useState } from "react"
import { Modal, Pressable, ScrollView, Text, View } from "react-native"

export interface SelectSheetProps {
	label?: string
	placeholder?: string
	sheetTitle?: string
	value?: string | null
	options: SelectFieldOptions[]
	onValueChange: (value: string) => void
	error?: string
	disabled?: boolean
	capitalizeValue?: boolean
	allowClear?: boolean
	clearLabel?: string
	onClear?: () => void
	accessibilityLabel?: string
	triggerClassName?: string
}

export const SelectSheet = ({
	label,
	placeholder = "Selecione...",
	sheetTitle,
	value,
	options,
	onValueChange,
	error,
	disabled = false,
	capitalizeValue = false,
	allowClear = false,
	clearLabel = "Limpar seleção",
	onClear,
	accessibilityLabel,
	triggerClassName,
}: SelectSheetProps) => {
	const [isOpen, setIsOpen] = useState(false)
	const selectedOption = options.find((option) => option.value === value)

	const handleSelect = (nextValue: string) => {
		onValueChange(nextValue)
		setIsOpen(false)
	}

	const handleClear = () => {
		onClear?.()
		setIsOpen(false)
	}

	return (
		<View className="gap-1.5">
			{label ? <Text className="text-sm font-medium text-foreground">{label}</Text> : null}
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
				accessibilityState={{ disabled }}
				disabled={disabled}
				onPress={() => setIsOpen(true)}
				className={[
					"min-h-11 flex-row items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2",
					error ? "border-destructive" : "border-input",
					disabled && "opacity-50",
					triggerClassName,
				]
					.filter(Boolean)
					.join(" ")}
			>
				<Text
					numberOfLines={1}
					className={[
						"text-sm",
						selectedOption ? "text-foreground" : "text-muted-foreground",
						capitalizeValue && "capitalize",
					]
						.filter(Boolean)
						.join(" ")}
				>
					{selectedOption ? selectedOption.label : placeholder}
				</Text>
				<ChevronDown size={16} color="#737373" />
			</Pressable>
			{error ? <Text className="text-xs text-destructive">{error}</Text> : null}

			<Modal visible={isOpen} transparent animationType="slide" onRequestClose={() => setIsOpen(false)}>
				<View className="flex-1 justify-end bg-black/50">
					<View className="max-h-[70%] rounded-t-2xl border-t border-border bg-card p-4">
						<View className="mb-3 flex-row items-center justify-between">
							<Text className="text-base font-semibold text-card-foreground">
								{sheetTitle ?? label ?? placeholder}
							</Text>
							<Pressable
								accessibilityRole="button"
								accessibilityLabel="Fechar seleção"
								onPress={() => setIsOpen(false)}
								className="rounded-lg p-1.5"
							>
								<X size={20} color="#737373" />
							</Pressable>
						</View>

						<ScrollView className="gap-1">
							{allowClear && value ? (
								<Pressable
									accessibilityRole="button"
									accessibilityLabel={clearLabel}
									onPress={handleClear}
									className="mb-1 flex-row items-center justify-between rounded-lg bg-secondary px-3 py-3"
								>
									<Text className="text-sm font-medium text-muted-foreground">{clearLabel}</Text>
								</Pressable>
							) : null}

							{options.map((option) => {
								const isSelected = option.value === value
								return (
									<Pressable
										key={option.value}
										accessibilityRole="button"
										accessibilityLabel={option.label}
										accessibilityState={{ selected: isSelected }}
										onPress={() => handleSelect(option.value)}
										className={[
											"mb-1 flex-row items-center justify-between rounded-lg px-3 py-3",
											isSelected ? "bg-secondary" : "bg-transparent",
										].join(" ")}
									>
										<Text
											className={[
												"text-sm text-foreground",
												isSelected && "font-semibold",
												capitalizeValue && "capitalize",
											]
												.filter(Boolean)
												.join(" ")}
										>
											{option.label}
										</Text>
										{isSelected ? <Check size={16} color="#10b981" /> : null}
									</Pressable>
								)
							})}
						</ScrollView>
					</View>
				</View>
			</Modal>
		</View>
	)
}
