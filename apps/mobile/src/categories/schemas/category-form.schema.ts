import { colors, currencyMaskToNumber, type Color } from "@cash-fluence/core"
import { z } from "zod"

const optionalMonthlyLimitSchema = z
	.union([z.string(), z.null(), z.undefined()])
	.transform((value) => {
		if (!value) return null
		const trimmed = value.trim()
		if (!trimmed) return null
		return currencyMaskToNumber(trimmed)
	})
	.pipe(
		z
			.number("Valor precisa ser um número")
			.finite("Valor precisa ser um número")
			.min(1, "Valor inválido")
			.nullable()
	)

export const categoryFormSchema = z.object({
	id: z.number().optional(),
	name: z.string("Nome é obrigatório").trim().min(1, "Nome inválido"),
	monthlyLimit: optionalMonthlyLimitSchema,
	color: z.enum(colors as [Color, ...Color[]], "Selecione uma cor válida"),
})

export type CategoryFormInput = z.input<typeof categoryFormSchema>
export type CategoryFormOutput = z.output<typeof categoryFormSchema>
