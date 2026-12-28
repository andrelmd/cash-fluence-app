import { Text, TextInput, View, type TextInputProps } from "react-native"

export interface TextFieldProps extends TextInputProps {
	label?: string
	error?: string
	containerClassName?: string
	inputClassName?: string
}

export const TextField = ({
	label,
	error,
	containerClassName,
	inputClassName,
	editable = true,
	...props
}: TextFieldProps) => (
	<View className={["gap-1.5", containerClassName].filter(Boolean).join(" ")}>
		{label ? <Text className="text-sm font-medium text-foreground">{label}</Text> : null}
		<TextInput
			editable={editable}
			accessibilityLabel={props.accessibilityLabel ?? label}
			className={[
				"min-h-11 rounded-lg border bg-background px-3 py-2 text-sm text-foreground",
				error ? "border-destructive" : "border-input",
				!editable && "opacity-50",
				inputClassName,
			]
				.filter(Boolean)
				.join(" ")}
			placeholderTextColor="#737373"
			{...props}
		/>
		{error ? <Text className="text-xs text-destructive">{error}</Text> : null}
	</View>
)
