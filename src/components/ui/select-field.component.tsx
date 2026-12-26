import * as SelectPrimitive from "@radix-ui/react-select"
import { FieldError as FieldFormError } from "react-hook-form"
import { SelectFieldOptions } from "../../interfaces/select-field-options.interface"
import { camelCaseToKebabCase } from "../../utils/camel-case-to-kebab-case.util"
import { Field, FieldError, FieldLabel } from "./field.component"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select.component"

interface SelectFieldProps extends React.ComponentProps<typeof Field> {
	label: string
	options: SelectFieldOptions[]
	name?: string
	placeholder?: string
	invalid?: boolean
	error?: FieldFormError
	slotProps: {
		select: React.ComponentProps<typeof SelectPrimitive.Root>
	}
}

export const SelectField = ({
	label,
	options,
	error,
	invalid,
	name,
	placeholder,
	slotProps,
	...props
}: SelectFieldProps) => {
	const { select } = slotProps
	const selectId = `select-${camelCaseToKebabCase(name ?? label)}`
	return (
		<Field data-invalid={invalid} {...props}>
			<FieldLabel htmlFor={selectId}>{label}</FieldLabel>
			<Select {...select}>
				<SelectTrigger id={selectId}>
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
				{invalid && <FieldError errors={[error]} />}
			</Select>
		</Field>
	)
}
