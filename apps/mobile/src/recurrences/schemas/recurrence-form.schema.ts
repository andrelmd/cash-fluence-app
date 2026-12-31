import { currencyMaskToNumber, TransactionType } from "@cash-fluence/core"
import dayjs from "dayjs"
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

const recurrenceTypeSchema = requiredIntFromInput("Selecione um tipo de recorrência").pipe(
	z
		.number("Selecione um tipo de recorrência")
		.refine(
			(value) => value === TransactionType.INCOME || value === TransactionType.EXPENSE,
			"Tipo de recorrência inválido"
		)
)

export const recurrenceFormSchema = z
	.object({
		id: z.number().nullable(),
		type: recurrenceTypeSchema,
		amount: z
			.string("Digite um valor válido")
			.transform(currencyMaskToNumber)
			.pipe(z.number("Digite um valor válido").finite("Digite um valor válido").min(1, "Valor inválido")),
		description: z.string("Digite uma descrição válida").trim().min(1, "Digite uma descrição válida"),
		createdBy: z.string().nullable().optional(),
		categoryIds: z.array(z.coerce.number()).default([]),
		month: requiredIntFromInput("Selecione um mês válido").pipe(
			z.number("Selecione um mês válido").min(0, "Mês inválido").max(11, "Mês inválido")
		),
		day: requiredIntFromInput("Selecione um dia válido").pipe(
			z.number("Selecione um dia válido").min(1, "Dia inválido").max(31, "Dia inválido")
		),
		createTransaction: z.boolean().default(false),
	})
	.superRefine((data, ctx) => {
		const maxDays = dayjs().date(1).month(data.month).daysInMonth()
		if (data.day > maxDays) {
			ctx.addIssue({
				code: "custom",
				path: ["day"],
				message: `Dia inválido para o mês selecionado (máximo ${maxDays})`,
			})
		}
	})

export type RecurrenceFormInput = z.input<typeof recurrenceFormSchema>
export type RecurrenceFormOutput = z.output<typeof recurrenceFormSchema>
