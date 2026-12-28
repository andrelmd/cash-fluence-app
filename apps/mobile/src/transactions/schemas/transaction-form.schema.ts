import { currencyMaskToNumber, TransactionType } from "@cash-fluence/core"
import dayjs from "dayjs"
import { z } from "zod"

const optionalPositiveIntSchema = z
	.union([z.string(), z.number(), z.null(), z.undefined()])
	.transform((value) => {
		if (value === null || value === undefined) return null
		if (typeof value === "string") {
			const trimmed = value.trim()
			if (!trimmed) return null
			return Number(trimmed)
		}
		return value
	})
	.pipe(z.number("Digite uma quantidade válida").int("Quantidade inválida").min(1, "Quantidade inválida").nullable())

const transactionTypeSchema = z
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
	.pipe(
		z
			.number("Selecione um tipo de transação")
			.refine(
				(value) => value === TransactionType.INCOME || value === TransactionType.EXPENSE,
				"Tipo de transação inválido"
			)
	)

export const transactionFormSchema = z
	.object({
		id: z.number().nullable(),
		type: transactionTypeSchema,
		amount: z
			.string("Digite um valor válido")
			.transform(currencyMaskToNumber)
			.pipe(z.number("Digite um valor válido").finite("Digite um valor válido").min(1, "Valor inválido")),
		description: z.string("Digite uma descrição válida").trim().min(1, "Digite uma descrição válida"),
		categoryIds: z.array(z.coerce.number()).default([]),
		paymentMethod: z.string().nullable().optional(),
		createdBy: z.string().nullable().optional(),
		createDate: z.date("Digite uma data válida").transform((value: Date) => dayjs(value)),
		dueDate: z.date("Digite uma data válida").transform((value: Date) => dayjs(value)),
		isPaid: z.boolean(),
		paymentDate: z
			.date("Digite uma data válida")
			.transform((value: Date) => dayjs(value))
			.nullable(),
		isInstallment: z.boolean(),
		installments: optionalPositiveIntSchema,
		currentInstallment: optionalPositiveIntSchema,
	})
	.superRefine((data, ctx) => {
		if (data.isPaid && !data.paymentDate) {
			ctx.addIssue({
				code: "custom",
				path: ["paymentDate"],
				message: "Digite uma data válida",
			})
		}

		if (data.isInstallment) {
			if (data.installments === null) {
				ctx.addIssue({
					code: "custom",
					path: ["installments"],
					message: "Digite uma quantidade válida",
				})
			}

			if (data.currentInstallment === null) {
				ctx.addIssue({
					code: "custom",
					path: ["currentInstallment"],
					message: "Digite uma quantidade válida",
				})
			}

			if (
				data.installments !== null &&
				data.currentInstallment !== null &&
				data.currentInstallment > data.installments
			) {
				ctx.addIssue({
					code: "custom",
					path: ["currentInstallment"],
					message: "Parcela atual não pode ser maior que o total",
				})
			}
		}
	})
	.transform((data) => ({
		...data,
		paymentDate: data.isPaid ? data.paymentDate : null,
	}))

export type TransactionFormInput = z.input<typeof transactionFormSchema>
export type TransactionFormOutput = z.output<typeof transactionFormSchema>
