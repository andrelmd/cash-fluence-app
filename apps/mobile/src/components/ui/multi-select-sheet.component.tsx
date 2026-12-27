import { type Color } from "@cash-fluence/core"
import { Check, ChevronDown, X } from "lucide-react-native"
import { useMemo, useState } from "react"
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native"
import { Badge } from "./badge.component"
import { Button } from "./button.component"
import { ColorCircle } from "./color-circle.component"

export interface MultiSelectSheetOption {
	value: string
	label: string
	color?: Color
}

export interface MultiSelectSheetProps {
	label?: string
	placeholder?: string
	sheetTitle?: string
	values: string[]
	options: MultiSelectSheetOption[]
	onValuesChange: (values: string[]) => void
	error?: string
	disabled?: boolean
	searchable?: boolean
	emptyText?: string
	accessibilityLabel?: string
}

export const MultiSelectSheet = ({
	label,
	placeholder = "Selecione...",
	sheetTitle,
	values,
	options,
	onValuesChange,
	error,
	disabled = false,
	searchable = true,
	emptyText = "Nenhum resultado encontrado.",
	accessibilityLabel,
}: MultiSelectSheetProps) => {
	const [isOpen, setIsOpen] = useState(false)
	const [searchQuery, setSearchQuery] = useState("")

	const selectedOptions = useMemo(() => options.filter((option) => values.includes(option.value)), [options, values])

	const filteredOptions = useMemo(() => {
		const trimmed = searchQuery.trim().toLowerCase()
		if (!searchable || !trimmed) return options
		return options.filter((option) => option.label.toLowerCase().includes(trimmed))
	}, [options, searchQuery, searchable])

	const toggleValue = (targetValue: string) => {
		if (values.includes(targetValue)) {
			onValuesChange(values.filter((current) => current !== targetValue))
			return
		}
		onValuesChange([...values, targetValue])
	}

	const handleClose = () => {
		setSearchQuery("")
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
				]
					.filter(Boolean)
					.join(" ")}
			>
				{selectedOptions.length > 0 ? (
					<View className="flex-1 flex-row flex-wrap gap-1.5">
						{selectedOptions.map((option) => (
							<Badge key={option.value} variant="secondary" className="gap-1.5">
								{option.color ? <ColorCircle color={option.color} size="xs" /> : null}
								<Text className="text-xs font-medium text-secondary-foreground">{option.label}</Text>
							</Badge>
						))}
					</View>
				) : (
					<Text className="flex-1 text-sm text-muted-foreground">{placeholder}</Text>
				)}
				<ChevronDown size={16} color="#737373" />
			</Pressable>
			{error ? <Text className="text-xs text-destructive">{error}</Text> : null}

			<Modal visible={isOpen} transparent animationType="slide" onRequestClose={handleClose}>
				<View className="flex-1 justify-end bg-black/50">
					<View className="max-h-[75%] rounded-t-2xl border-t border-border bg-card p-4">
						<View className="mb-3 flex-row items-center justify-between">
							<Text className="text-base font-semibold text-card-foreground">
								{sheetTitle ?? label ?? placeholder}
							</Text>
							<Pressable
								accessibilityRole="button"
								accessibilityLabel="Fechar seleção múltipla"
								onPress={handleClose}
								className="rounded-lg p-1.5"
							>
								<X size={20} color="#737373" />
							</Pressable>
						</View>

						{searchable ? (
							<TextInput
								value={searchQuery}
								onChangeText={setSearchQuery}
								placeholder="Buscar..."
								placeholderTextColor="#737373"
								accessibilityLabel="Buscar opções"
								className="mb-3 min-h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
							/>
						) : null}

						<ScrollView className="max-h-72">
							{filteredOptions.length === 0 ? (
								<Text className="py-6 text-center text-sm text-muted-foreground">{emptyText}</Text>
							) : (
								filteredOptions.map((option) => {
									const isSelected = values.includes(option.value)
									return (
										<Pressable
											key={option.value}
											accessibilityRole="button"
											accessibilityLabel={option.label}
											accessibilityState={{ selected: isSelected }}
											onPress={() => toggleValue(option.value)}
											className={[
												"mb-1 flex-row items-center justify-between rounded-lg px-3 py-3",
												isSelected ? "bg-secondary" : "bg-transparent",
											].join(" ")}
										>
											<View className="flex-row items-center gap-2.5">
												{option.color ? <ColorCircle color={option.color} size="sm" /> : null}
												<Text
													className={[
														"text-sm text-foreground",
														isSelected && "font-semibold",
													]
														.filter(Boolean)
														.join(" ")}
												>
													{option.label}
												</Text>
											</View>
											{isSelected ? <Check size={16} color="#10b981" /> : null}
										</Pressable>
									)
								})
							)}
						</ScrollView>

						<View className="mt-3 flex-row gap-2">
							{values.length > 0 ? (
								<Button variant="outline" className="flex-1" onPress={() => onValuesChange([])}>
									Limpar
								</Button>
							) : null}
							<Button className="flex-1" onPress={handleClose}>
								Concluir
							</Button>
						</View>
					</View>
				</View>
			</Modal>
		</View>
	)
}
