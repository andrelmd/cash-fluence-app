import { Category, Transaction, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import { toast } from "sonner-native"
import { TransactionFormModal } from "./transaction-form-modal.component"

jest.setTimeout(15000)

const mockUpdateAsync = jest.fn()
let mockIsPending = false

const mockCategories: Category[] = [
	new Category({ id: 1, name: "Alimentação", color: "orange" }),
	new Category({ id: 2, name: "Transporte", color: "blue" }),
]

jest.mock("@cash-fluence/core/react", () => ({
	useFetchCategories: () => ({ data: mockCategories }),
	useUpdateTransaction: () => ({
		mutateAsync: mockUpdateAsync,
		isPending: mockIsPending,
	}),
}))

describe("TransactionFormModal", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsPending = false
		mockUpdateAsync.mockResolvedValue(undefined)
	})

	it("resets cancelled creation inputs when reopened", async () => {
		const onOpenChange = jest.fn()
		const { rerender } = await render(<TransactionFormModal open transaction={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Compra cancelada")
		await fireEvent.changeText(screen.getByLabelText("Valor da transação"), "5000")

		await rerender(<TransactionFormModal open={false} transaction={null} onOpenChange={onOpenChange} />)
		await rerender(<TransactionFormModal open transaction={null} onOpenChange={onOpenChange} />)

		expect(screen.getByLabelText("Descrição").props.value).toBe("")
		expect(screen.getByLabelText("Valor da transação").props.value).toBe("")
	})

	it("validates amount >= R$ 1,00 and description before submitting", async () => {
		await render(<TransactionFormModal open transaction={null} onOpenChange={jest.fn()} />)

		await fireEvent.changeText(screen.getByLabelText("Valor da transação"), "99")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(screen.getByText("Valor inválido")).toBeTruthy()
			expect(screen.getByText("Digite uma descrição válida")).toBeTruthy()
		})
		expect(mockUpdateAsync).not.toHaveBeenCalled()
	})

	it("creates an installment transaction via saveInInstallments", async () => {
		const onOpenChange = jest.fn()
		await render(<TransactionFormModal open transaction={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Notebook")
		await fireEvent.press(screen.getByRole("button", { name: "Forma de pagamento" }))
		await fireEvent.press(screen.getByRole("button", { name: "Parcelado" }))

		expect(screen.getByLabelText("Valor da parcela")).toBeTruthy()
		await fireEvent.changeText(screen.getByLabelText("Valor da parcela"), "50000")
		await fireEvent.changeText(screen.getByLabelText("Quantidade de parcelas"), "3")
		await fireEvent.changeText(screen.getByLabelText("Parcela atual"), "1")

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateAsync).toHaveBeenCalledTimes(1)
		})

		const call = mockUpdateAsync.mock.calls[0][0]
		expect(call.saveInInstallments).toBe(true)
		expect(call.transaction.description).toBe("Notebook")
		expect(call.transaction.amount).toBe(500)
		expect(call.transaction.installments).toBe(3)
		expect(call.transaction.currentInstallment).toBe(1)
		expect(onOpenChange).toHaveBeenCalledWith(false)
		expect(toast.success).toHaveBeenCalledWith("Transação salva com sucesso")
	})

	it("always renders 'Valor da transação' and preserves installment metadata when editing an installment transaction", async () => {
		const installmentTx = new Transaction({
			id: 42,
			description: "Geladeira",
			amount: 350,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-15"),
			createDate: dayjs("2026-04-01"),
			paymentDate: dayjs("2026-04-15"),
			installments: 6,
			currentInstallment: 2,
			installmentCode: "fridge-99",
		})

		const onOpenChange = jest.fn()
		await render(<TransactionFormModal open transaction={installmentTx} onOpenChange={onOpenChange} />)

		expect(screen.getByText("Editar transação")).toBeTruthy()
		expect(screen.queryByRole("button", { name: "Forma de pagamento" })).toBeNull()
		expect(screen.getByLabelText("Valor da transação")).toBeTruthy()

		// Update amount and toggle isPaid off -> must update amount cleanly & clear paymentDate to null
		await fireEvent.changeText(screen.getByLabelText("Valor da transação"), "47550")
		await fireEvent(screen.getByRole("switch", { name: "Transação Paga" }), "valueChange", false)

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateAsync).toHaveBeenCalledTimes(1)
		})

		const call = mockUpdateAsync.mock.calls[0][0]
		expect(call.saveInInstallments).toBe(false)
		expect(call.transaction.id).toBe(42)
		expect(call.transaction.amount).toBe(475.5)
		expect(call.transaction.installmentCode).toBe("fridge-99")
		expect(call.transaction.installments).toBe(6)
		expect(call.transaction.currentInstallment).toBe(2)
		expect(call.transaction.paymentDate).toBeNull()
	})

	it("shows error toast on save failure and keeps modal open", async () => {
		mockUpdateAsync.mockRejectedValueOnce(new Error("Erro ao salvar"))
		const onOpenChange = jest.fn()

		await render(<TransactionFormModal open transaction={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Café")
		await fireEvent.changeText(screen.getByLabelText("Valor da transação"), "1000")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Erro ao salvar")
		})
		expect(onOpenChange).not.toHaveBeenCalledWith(false)
	})

	it("disables submit button while mutation is pending", async () => {
		mockIsPending = true
		await render(<TransactionFormModal open transaction={null} onOpenChange={jest.fn()} />)

		const saveButton = screen.getByRole("button", { name: "Salvar" })
		expect(saveButton.props.accessibilityState?.disabled).toBe(true)
	})
})
