import { Category, Transaction, TransactionFilterType, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import { toast } from "sonner-native"
import { TransactionCard } from "./transaction-card.component"

jest.setTimeout(15000)

const mockUpdateAsync = jest.fn()
const mockDeleteAsync = jest.fn()
const mockCategories: Category[] = [
	new Category({ id: 1, name: "Alimentação", color: "orange" }),
	new Category({ id: 2, name: "Casa", color: "blue" }),
]

let mockIsUpdating = false
let mockIsDeleting = false

jest.mock("@cash-fluence/core/react", () => ({
	useFetchCategories: () => ({ data: mockCategories }),
	useFetchTransactions: () => ({ data: [], isLoading: false }),
	useUpdateTransaction: () => ({
		mutateAsync: mockUpdateAsync,
		isPending: mockIsUpdating,
	}),
	useDeleteTransaction: () => ({
		mutateAsync: mockDeleteAsync,
		isPending: mockIsDeleting,
	}),
}))

describe("TransactionCard", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsUpdating = false
		mockIsDeleting = false
		mockUpdateAsync.mockResolvedValue(undefined)
		mockDeleteAsync.mockResolvedValue(undefined)
	})

	it("renders description, categories, payment method, due date, and formatted expense amount", async () => {
		const transaction = new Transaction({
			id: 1,
			description: "Supermercado",
			amount: 125.5,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-15"),
			createDate: dayjs("2026-04-15"),
			paymentMethod: "PIX",
			categoryIds: [1],
		})

		await render(
			<TransactionCard
				transaction={transaction}
				filterDate={dayjs("2026-04-01")}
				filterType={TransactionFilterType.ALL}
			/>
		)

		expect(screen.getByText("Supermercado")).toBeTruthy()
		expect(screen.getByText("Alimentação")).toBeTruthy()
		expect(screen.getByText("PIX")).toBeTruthy()
		expect(screen.getByText("15/04/2026")).toBeTruthy()
		expect(screen.getByText(/-R\$\s*125,50/)).toBeTruthy()
	})

	it("renders installment badge, paid status, and inclusion note when filterType is ALL", async () => {
		const transaction = new Transaction({
			id: 2,
			description: "Notebook",
			amount: 500,
			type: TransactionType.EXPENSE,
			createDate: dayjs("2026-04-02"),
			dueDate: dayjs("2026-05-10"),
			paymentDate: dayjs("2026-05-10"),
			installments: 3,
			currentInstallment: 1,
			installmentCode: "inst-1",
		})

		await render(
			<TransactionCard
				transaction={transaction}
				filterDate={dayjs("2026-04-01")}
				filterType={TransactionFilterType.ALL}
			/>
		)

		expect(screen.getByText("1/3x")).toBeTruthy()
		expect(screen.getByText("10/05/2026 • Pago")).toBeTruthy()
		expect(screen.getByText("Incluída por data de compra")).toBeTruthy()
	})

	it("toggles payment status from pending to paid and handles error toast", async () => {
		const pendingTx = new Transaction({
			id: 3,
			description: "Internet",
			amount: 100,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-20"),
			paymentDate: null,
		})

		await render(<TransactionCard transaction={pendingTx} />)

		const payButton = screen.getByRole("button", { name: "Marcar Internet como pago" })
		await fireEvent.press(payButton)

		await waitFor(() => {
			expect(mockUpdateAsync).toHaveBeenCalledTimes(1)
		})
		const callArg = mockUpdateAsync.mock.calls[0][0]
		expect(callArg.saveInInstallments).toBe(false)
		expect(callArg.transaction.paymentDate).not.toBeNull()
		expect(toast.success).toHaveBeenCalledWith("Transação marcada como paga")

		mockUpdateAsync.mockRejectedValueOnce(new Error("Erro ao atualizar"))
		await fireEvent.press(payButton)
		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Erro ao atualizar")
		})
	})

	it("toggles payment status from paid to pending", async () => {
		const paidTx = new Transaction({
			id: 4,
			description: "Salário",
			amount: 3000,
			type: TransactionType.INCOME,
			dueDate: dayjs("2026-04-05"),
			paymentDate: dayjs("2026-04-05"),
		})

		await render(<TransactionCard transaction={paidTx} />)

		const unpayButton = screen.getByRole("button", { name: "Marcar Salário como pendente" })
		await fireEvent.press(unpayButton)

		await waitFor(() => {
			expect(mockUpdateAsync).toHaveBeenCalledTimes(1)
		})
		expect(mockUpdateAsync.mock.calls[0][0].transaction.paymentDate).toBeNull()
		expect(toast.success).toHaveBeenCalledWith("Transação marcada como pendente")
	})

	it("calls onEdit when edit button is pressed", async () => {
		const onEdit = jest.fn()
		const tx = new Transaction({
			id: 5,
			description: "Aluguel",
			amount: 1500,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-05"),
		})

		await render(<TransactionCard transaction={tx} onEdit={onEdit} />)

		await fireEvent.press(screen.getByRole("button", { name: "Editar Aluguel" }))
		expect(onEdit).toHaveBeenCalledWith(tx)
	})

	it("opens ConfirmDialog for single transaction delete and deletes on confirm", async () => {
		const tx = new Transaction({
			id: 6,
			description: "Farmácia",
			amount: 45,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-08"),
		})

		await render(<TransactionCard transaction={tx} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Farmácia" }))
		expect(screen.getByText("Excluir transação?")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(mockDeleteAsync).toHaveBeenCalledWith(tx)
			expect(toast.success).toHaveBeenCalledWith("Transação excluída com sucesso")
		})
	})

	it("opens TransactionDeleteInstallmentsDialog when deleting an installment transaction", async () => {
		const tx = new Transaction({
			id: 7,
			description: "Celular",
			amount: 300,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-10"),
			installments: 10,
			currentInstallment: 1,
			installmentCode: "cell-123",
		})

		await render(<TransactionCard transaction={tx} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Celular" }))
		expect(screen.getByText("Deseja remover todas as parcelas da transação Celular?")).toBeTruthy()
	})

	it("disables quick-pay and delete confirmation buttons while mutations are pending", async () => {
		const tx = new Transaction({
			id: 8,
			description: "Água",
			amount: 80,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-12"),
			paymentDate: null,
		})

		mockIsUpdating = true
		const { rerender } = await render(<TransactionCard transaction={tx} />)

		expect(screen.getByRole("button", { name: "Marcar Água como pago" }).props.accessibilityState?.disabled).toBe(
			true
		)

		mockIsUpdating = false
		await rerender(<TransactionCard transaction={tx} />)
		await fireEvent.press(screen.getByRole("button", { name: "Excluir Água" }))

		mockIsDeleting = true
		await rerender(<TransactionCard transaction={tx} />)
		expect(screen.getByRole("button", { name: "Excluir" }).props.accessibilityState?.disabled).toBe(true)
	})
})
