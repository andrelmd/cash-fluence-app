import { currencyMask } from "@cash-fluence/core"
import { Text, TextInput, View, type TextInputProps } from "react-native"

export interface CurrencyFieldProps extends Omit<TextInputProps, "onChangeText" | "value"> {
	label?: string
	value: string
	onChangeText: (maskedValue: string) => void
	error?: string
	containerClassName?: string
}

export const CurrencyField = ({
	label,
	value,
	onChangeText,
	error,
	placeholder = "0,00",
	editable = true,
	containerClassName,
	...props
}: CurrencyFieldProps) => {
	const handleChangeText = (rawText: string) => {
		onChangeText(currencyMask(rawText))
	}

	return (
		<View className={["gap-1.5", containerClassName].filter(Boolean).join(" ")}>
			{label ? <Text className="text-sm font-medium text-foreground">{label}</Text> : null}
			<View
				className={[
					"min-h-11 flex-row items-center rounded-lg border bg-background px-3",
					error ? "border-destructive" : "border-input",
					!editable && "opacity-50",
				]
					.filter(Boolean)
					.join(" ")}
			>
				<Text className="mr-2 text-sm font-medium text-muted-foreground">R$</Text>
				<TextInput
					value={value}
					onChangeText={handleChangeText}
					keyboardType="numeric"
					placeholder={placeholder}
					placeholderTextColor="#737373"
					editable={editable}
					accessibilityLabel={props.accessibilityLabel ?? label}
					className="flex-1 py-2 text-sm text-foreground"
					{...props}
				/>
			</View>
			{error ? <Text className="text-xs text-destructive">{error}</Text> : null}
		</View>
	)
}
