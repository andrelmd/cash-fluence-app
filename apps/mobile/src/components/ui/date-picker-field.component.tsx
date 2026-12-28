import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker"
import dayjs from "dayjs"
import { Calendar } from "lucide-react-native"
import { useState } from "react"
import { Platform, Pressable, Text, View } from "react-native"

export interface DatePickerFieldProps {
	label?: string
	value: Date
	onChange: (date: Date) => void
	error?: string
	disabled?: boolean
	minimumDate?: Date
	maximumDate?: Date
	accessibilityLabel?: string
}

export const DatePickerField = ({
	label,
	value,
	onChange,
	error,
	disabled = false,
	minimumDate,
	maximumDate,
	accessibilityLabel,
}: DatePickerFieldProps) => {
	const [isPickerOpen, setIsPickerOpen] = useState(false)

	const handlePickerChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
		setIsPickerOpen(false)
		if (event.type === "set" && selectedDate) {
			onChange(selectedDate)
		}
	}

	return (
		<View className="gap-1.5">
			{label ? <Text className="text-sm font-medium text-foreground">{label}</Text> : null}
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={accessibilityLabel ?? label ?? "Selecionar data"}
				accessibilityState={{ disabled }}
				disabled={disabled}
				onPress={() => setIsPickerOpen(true)}
				className={[
					"min-h-11 flex-row items-center gap-2.5 rounded-lg border bg-background px-3 py-2",
					error ? "border-destructive" : "border-input",
					disabled && "opacity-50",
				]
					.filter(Boolean)
					.join(" ")}
			>
				<Calendar size={16} color="#737373" />
				<Text className="text-sm text-foreground">{dayjs(value).format("DD/MM/YYYY")}</Text>
			</Pressable>
			{error ? <Text className="text-xs text-destructive">{error}</Text> : null}

			{isPickerOpen ? (
				<DateTimePicker
					value={value}
					mode="date"
					display={Platform.OS === "ios" ? "spinner" : "default"}
					minimumDate={minimumDate}
					maximumDate={maximumDate}
					onChange={handlePickerChange}
				/>
			) : null}
		</View>
	)
}
