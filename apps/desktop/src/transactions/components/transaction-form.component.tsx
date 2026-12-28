import { currencyMask, currencyMaskToNumber, TransactionType, Transaction } from "@cash-fluence/core"
import { useOptionalSync, useUpdateTransaction } from "@cash-fluence/core/react"
import { zodResolver } from "@hookform/resolvers/zod"
import dayjs from "dayjs"
import { useEffect, useState } from "react"
import { FormProvider, useForm } from "react-hook-form"
import z from "zod"
import { Button } from "../../components/ui/button.component"
import { Collapsible, CollapsibleContent } from "../../components/ui/collapsible.component"
import { ControlledDatePicker } from "../../components/ui/controlled-date-picker.component"
import { ControlledSelect } from "../../components/ui/controlled-select.component"
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../../components/ui/dialog.component"
import { Label } from "../../components/ui/label.component"
import { MultiSelectCategories } from "../../components/ui/multi-select-categories.component"
import { SelectField } from "../../components/ui/select-field.component"
import { ShowIf } from "../../components/ui/show-if.component"
import { Switch } from "../../components/ui/switch.component"
import { TextField } from "../../components/ui/text-field.component"

const formSchema = z.object({
	id: z.number().nullable(),
	type: z.coerce.number("Selecione um tipo de transação").min(0, "Tipo de transação inválido"),
	amount: z
		.string("Digite um valor válido")
		.transform(currencyMaskToNumber)
		.pipe(z.number("Digite um valor válido").min(1, "Valor inválido")),
	description: z.string("Digite uma descrição válida"),
	categoryIds: z.array(z.coerce.number()).default([]),
	paymentMethod: z.string().nullable().optional(),
	createdBy: z.string().nullable().optional(),
	createDate: z.date("Digite uma data válida").transform((value: Date) => dayjs(value)),
	dueDate: z.date("Digite uma data válida").transform((value: Date) => dayjs(value)),
	paymentDate: z
		.date("Digite uma data válida")
		.transform((value: Date) => dayjs(value))
		.nullable(),
	installments: z.coerce.number("Digite uma quantidade válida").min(1).nullable(),
	currentInstallment: z.coerce.number("Digite uma quantidade válida").min(1).nullable(),
})

type SchemaInput = z.input<typeof formSchema>
type SchemaOutput = z.output<typeof formSchema>

interface TransactionFormProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	transaction: Transaction | null
	onClose?: () => void
}

export const TransactionForm = ({ onOpenChange, open, transaction, onClose }: TransactionFormProps) => {
	const [isInstallment, setIsInstallment] = useState(false)
	const [isPaid, setIsPaid] = useState(false)
	const { mutateAsync: updateFn } = useUpdateTransaction()
	const sync = useOptionalSync()
	const defaultOwnerName = sync?.status.deviceState?.ownerName ?? ""
	const methods = useForm<SchemaInput, any, SchemaOutput>({
		resolver: zodResolver(formSchema),
	})

	const handleOnIsInstallmentChange = (open: boolean) => {
		setIsInstallment(open)
	}

	const resetForm = () => {
		methods.reset()
		setIsInstallment(false)
		setIsPaid(false)
	}

	const handleOnsubmit = async (data: SchemaOutput) => {
		await updateFn({
			transaction: new Transaction(data),
			saveInInstallments: isInstallment,
		})
		handleOnClose()
	}

	const handleOnClose = () => {
		resetForm()
		if (onClose) onClose()
	}

	const handleOnOpenChange = (open: boolean) => {
		if (!open) {
			resetForm()
		}
		onOpenChange(open)
	}

	useEffect(() => {
		if (!isInstallment) {
			methods.setValue("installments", null)
			methods.setValue("currentInstallment", null)
		}
	}, [isInstallment])

	useEffect(() => {
		if (!isPaid) {
			methods.setValue("paymentDate", null)
		}
		methods.setValue("paymentDate", new Date())
	}, [isPaid])

	useEffect(() => {
		const hasInstallments = !!transaction?.installments && transaction.installments > 0
		setIsInstallment(hasInstallments)
		const hasPaymentDate = !!transaction?.paymentDate
		setIsPaid(hasPaymentDate)

		const defaultValues = {
			id: transaction?.id || null,
			type: transaction?.type?.toString() ?? null,
			amount: currencyMask(transaction?.amount),
			description: transaction?.description || "",
			categoryIds: transaction?.categoryIds || [],
			paymentMethod: transaction?.paymentMethod || null,
			createdBy: transaction ? (transaction.createdBy ?? "") : defaultOwnerName,
			createDate: transaction?.createDate?.toDate() || new Date(),
			dueDate: transaction?.dueDate?.toDate() || new Date(),
			paymentDate: transaction?.paymentDate?.toDate() || null,
			installments: transaction?.installments?.toString() || null,
			currentInstallment: transaction?.currentInstallment?.toString() || null,
		}
		methods.reset(defaultValues)
	}, [transaction, methods, open, defaultOwnerName])

	return (
		<FormProvider {...methods}>
			<Dialog open={open} onOpenChange={handleOnOpenChange}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{transaction ? "Editar transação" : "Nova transação"}</DialogTitle>
						<DialogDescription>Crie uma nova entrada ou saída para suas transações.</DialogDescription>
					</DialogHeader>
					<form onSubmit={methods.handleSubmit(handleOnsubmit)}>
						<div className="flex flex-1 flex-col gap-4 overflow-auto">
							<ControlledSelect
								label="Tipo"
								name="type"
								placeholder="Tipo de transação"
								options={[
									{
										label: "Entrada",
										value: String(TransactionType.INCOME),
									},
									{
										label: "Saída",
										value: String(TransactionType.EXPENSE),
									},
								]}
							/>
							<TextField label="Descrição" name="description" />
							<TextField
								label="Feito por (opcional)"
								name="createdBy"
								placeholder="Ex.: André ou Jessica"
							/>
							<ControlledSelect
								label="Meio de pagamento"
								name="paymentMethod"
								placeholder="Selecione um meio de pagamento"
								options={[
									{ label: "PIX", value: "PIX" },
									{ label: "Cartão de Crédito", value: "Cartão de crédito" },
									{ label: "Cartão de Débito", value: "Cartão de débito" },
									{ label: "Boleto", value: "Boleto" },
								]}
							/>
							<MultiSelectCategories name="categoryIds" label="Categorias" />
							<ControlledDatePicker name="createDate" label="Data da transação" />
							<ControlledDatePicker name="dueDate" label="Data de vencimento" />
							<ShowIf option={transaction} value={null}>
								<SelectField
									label="Forma de pagamento"
									options={[
										{ label: "A vista", value: "false" },
										{ label: "Parcelado", value: "true" },
									]}
									slotProps={{
										select: {
											value: isInstallment.toString(),
											onValueChange: (value) => setIsInstallment(value === "true" ? true : false),
										},
									}}
								/>
								<Collapsible open={isInstallment} onOpenChange={handleOnIsInstallmentChange}>
									<CollapsibleContent className="flex flex-col gap-4">
										<TextField label={"Valor da parcela"} name="amount" mask={currencyMask} />
										<div className="flex gap-8">
											<TextField label="Quantidade de parcelas" name="installments" />
											<TextField label="Parcela atual" name="currentInstallment" />
										</div>
									</CollapsibleContent>
								</Collapsible>
							</ShowIf>
							<Collapsible open={!isInstallment} onOpenChange={handleOnIsInstallmentChange}>
								<CollapsibleContent>
									<TextField label={"Valor da transação"} name="amount" mask={currencyMask} />
								</CollapsibleContent>
							</Collapsible>
							<div className="flex items-center justify-between">
								<Label htmlFor="is-paid">Transação Paga</Label>
								<Switch id="is-paid" checked={isPaid} onCheckedChange={setIsPaid} />
							</div>
							<Collapsible open={isPaid} onOpenChange={setIsPaid}>
								<CollapsibleContent>
									<ControlledDatePicker name="paymentDate" label="Data do pagamento" />
								</CollapsibleContent>
							</Collapsible>

							<DialogFooter>
								<DialogClose asChild>
									<Button variant="ghost" type="button" onClick={handleOnClose}>
										Fechar
									</Button>
								</DialogClose>
								<Button type="submit">Salvar</Button>
							</DialogFooter>
						</div>
					</form>
				</DialogContent>
			</Dialog>
		</FormProvider>
	)
}
