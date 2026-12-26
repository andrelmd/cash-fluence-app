import * as SelectPrimitive from "@radix-ui/react-select"
import React from "react"
import { Controller, useFormContext } from "react-hook-form"
import { SelectFieldOptions } from "../../interfaces/select-field-options.interface"
import { Field } from "./field.component"
import { SelectField } from "./select-field.component"

interface ControlledSelectProps extends React.ComponentProps<typeof Field> {
	name: string
	label: string
	placeholder?: string
	options: SelectFieldOptions[]
	slotProps?: {
		select: React.ComponentProps<typeof SelectPrimitive.Root>
	}
}

export const ControlledSelect = ({ label, name, options, placeholder, ...props }: ControlledSelectProps) => {
	const { control } = useFormContext()

	return (
		<Controller
			name={name}
			control={control}
			render={({ field, fieldState }) => (
				<SelectField
					{...props}
					{...fieldState}
					label={label}
					options={options}
					placeholder={placeholder}
					slotProps={{
						select: {
							...field,
							onValueChange: field.onChange,
						},
					}}
				/>
			)}
		/>
	)
}
