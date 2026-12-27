import { currencyMaskToNumber } from "@cash-fluence/core"
import { z } from "zod"

const requiredIntFromInput = (requiredMessage: string) =>
	z
		.union([z.string(), z.number(), z.null(), z.undefined()])
		.transform((value) => {
			if (value === null || value === undefined) return Number.NaN
			if (typeof value === "string") {
				const trimmed = value.trim()
				if (!trimmed) return Number.NaN
				return Number(trimmed)
			}
			return value
		})
		.pipe(z.number(requiredMessage).int(requiredMessage))

export const planningFormSchema = z.object({
	id: z.number().optional(),
	amount: z
		.string("Digite um valor válido")
		.transform(currencyMaskToNumber)
		.pipe(z.number("Digite um valor válido").finite("Digite um valor válido").min(1, "Valor inválido")),
	categoryId: requiredIntFromInput("Selecione uma categoria válida").pipe(
		z.number("Selecione uma categoria válida").min(1, "Categoria inválida")
	),
	month: requiredIntFromInput("Selecione um mês válido").pipe(
		z.number("Selecione um mês válido").min(0, "Mês inválido").max(11, "Mês inválido")
	),
	year: requiredIntFromInput("Digite um ano válido").pipe(z.number("Digite um ano válido").min(1900, "Ano inválido")),
})

export type PlanningFormInput = z.input<typeof planningFormSchema>
export type PlanningFormOutput = z.output<typeof planningFormSchema>
