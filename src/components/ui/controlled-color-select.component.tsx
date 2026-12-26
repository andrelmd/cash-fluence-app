import { Controller, useFormContext } from "react-hook-form"
import { colors } from "../../constants/colors.constants"
import { camelCaseToKebabCase } from "../../utils/camel-case-to-kebab-case.util"
import { ColorButton } from "./color-button.component"
import { Field, FieldError, FieldLabel } from "./field.component"

interface ControlledColorSelectProps {
	name: string
	label: string
}

export const ControlledColorSelect = ({ label, name }: ControlledColorSelectProps) => {
	const { control } = useFormContext()

	const fieldId = `color-select-${camelCaseToKebabCase(name)}`

	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => (
				<Field data-invalid={fieldState.invalid}>
					<div className="flex flex-col flex-wrap gap-2">
						<FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
						<div id={fieldId} className="flex flex-wrap gap-3">
							{colors.map((color) => (
								<ColorButton
									key={color}
									type="button"
									color={color}
									selected={field.value === color}
									onClick={() => field.onChange(color)}
								/>
							))}
						</div>
					</div>
					{fieldState.error && <FieldError errors={[fieldState.error]} />}
				</Field>
			)}
		/>
	)
}
