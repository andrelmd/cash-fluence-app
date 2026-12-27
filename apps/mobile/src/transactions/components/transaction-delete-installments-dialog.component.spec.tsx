import { Transaction, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import { toast } from "sonner-native"
import { TransactionDeleteInstallmentsDialog } from "./transaction-delete-installments-dialog.component"

jest.setTimeout(15000)

const mockDeleteAsync = jest.fn()
const mockUseFetchTransactions = jest.fn()

jest.mock("@cash-fluence/core/react", () => ({
	useDeleteTransaction: () => ({
		mutateAsync: mockDeleteAsync,
		isPending: false,
	}),
	useFetchTransactions: (options: unknown) => mockUseFetchTransactions(options),
}))

const installmentOne = new Transaction({
	id: 10,
	description: "Notebook",
	amount: 500,
	type: TransactionType.EXPENSE,
	dueDate: dayjs("2026-04-10"),
	installments: 2,
	currentInstallment: 1,
	installmentCode: "inst-123",
})

const installmentTwo = new Transaction({
	id: 11,
	description: "Notebook",
	amount: 500,
	type: TransactionType.EXPENSE,
	dueDate: dayjs("2026-05-10"),
	installments: 2,
	currentInstallment: 2,
	installmentCode: "inst-123",
})

describe("TransactionDeleteInstallmentsDialog", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockDeleteAsync.mockResolvedValue(undefined)
		mockUseFetchTransactions.mockReturnValue({
			data: [installmentOne, installmentTwo],
			isLoading: false,
		})
	})

	it("returns null when transaction has no installmentCode", async () => {
		const single = new Transaction({
			id: 1,
			description: "Café",
			amount: 10,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-10"),
		})

		await render(<TransactionDeleteInstallmentsDialog transaction={single} open onOpenChange={jest.fn()} />)

		expect(screen.queryByText(/Deseja remover todas as parcelas/)).toBeNull()
		expect(mockUseFetchTransactions).not.toHaveBeenCalled()
	})

	it("returns null and skips fetching installments when open is false", async () => {
		await render(
			<TransactionDeleteInstallmentsDialog transaction={installmentOne} open={false} onOpenChange={jest.fn()} />
		)

		expect(screen.queryByText(/Deseja remover todas as parcelas/)).toBeNull()
		expect(mockUseFetchTransactions).not.toHaveBeenCalled()
	})

	it("deletes only the selected installment when 'Não, apenas esta' is pressed", async () => {
		const onOpenChange = jest.fn()
		await render(
			<TransactionDeleteInstallmentsDialog transaction={installmentOne} open onOpenChange={onOpenChange} />
		)

		expect(screen.getByText("Deseja remover todas as parcelas da transação Notebook?")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Não, apenas esta" }))

		await waitFor(() => {
			expect(mockDeleteAsync).toHaveBeenCalledTimes(1)
			expect(mockDeleteAsync).toHaveBeenCalledWith(installmentOne)
			expect(onOpenChange).toHaveBeenCalledWith(false)
			expect(toast.success).toHaveBeenCalledWith("Transação excluída com sucesso")
		})
	})

	it("deletes all installments when 'Excluir todas as parcelas' is pressed", async () => {
		const onOpenChange = jest.fn()
		await render(
			<TransactionDeleteInstallmentsDialog transaction={installmentOne} open onOpenChange={onOpenChange} />
		)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir todas as parcelas" }))

		await waitFor(() => {
			expect(mockUseFetchTransactions).toHaveBeenCalledWith({ installmentCode: "inst-123" })
			expect(mockDeleteAsync).toHaveBeenCalledTimes(2)
			expect(mockDeleteAsync).toHaveBeenCalledWith(installmentOne)
			expect(mockDeleteAsync).toHaveBeenCalledWith(installmentTwo)
			expect(onOpenChange).toHaveBeenCalledWith(false)
			expect(toast.success).toHaveBeenCalledWith("Parcelas excluídas com sucesso")
		})
	})

	it("shows error toast when deletion fails and keeps dialog open", async () => {
		mockDeleteAsync.mockRejectedValueOnce(new Error("Falha no banco"))
		const onOpenChange = jest.fn()

		await render(
			<TransactionDeleteInstallmentsDialog transaction={installmentOne} open onOpenChange={onOpenChange} />
		)

		await fireEvent.press(screen.getByRole("button", { name: "Não, apenas esta" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Falha no banco")
		})
		expect(onOpenChange).not.toHaveBeenCalledWith(false)
	})
})
