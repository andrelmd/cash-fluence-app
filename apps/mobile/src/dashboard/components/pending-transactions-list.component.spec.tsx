import { type Category, type CoreServices, Transaction, TransactionType } from "@cash-fluence/core"
import { CoreServicesProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { toast } from "sonner-native"
import { PendingTransactionsList } from "./pending-transactions-list.component"

dayjs.locale("pt-br")

const mockUpdate = jest.fn()

const mockCoreServices = {
	transactionsService: {
		update: mockUpdate,
	},
} as unknown as CoreServices

const categories: Category[] = [
	{ id: 1, name: "Moradia", color: "blue", monthlyLimit: null },
	{ id: 2, name: "Salário", color: "green", monthlyLimit: null },
]

const renderPendingList = async (transactions: Transaction[], isLoading = false) => {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
	})
	return render(
		<CoreServicesProvider services={mockCoreServices}>
			<QueryClientProvider client={queryClient}>
				<PendingTransactionsList
					transactions={transactions}
					categories={categories}
					date={dayjs("2026-01-15").locale("pt-br")}
					isLoading={isLoading}
				/>
			</QueryClientProvider>
		</CoreServicesProvider>
	)
}

describe("PendingTransactionsList", () => {
	beforeEach(() => {
		mockUpdate.mockReset().mockResolvedValue(undefined)
		jest.mocked(toast.success).mockClear()
		jest.mocked(toast.error).mockClear()
	})

	it("renders empty state when there are no pending transactions", async () => {
		await renderPendingList([])

		expect(screen.getByText("Lançamentos pendentes")).toBeTruthy()
		expect(screen.getByText("Nenhum lançamento pendente")).toBeTruthy()
	})

	it("sorts transactions by dueDate ascending, shows totals, status badges and category chips", async () => {
		const today = dayjs().startOf("day")
		const overdue = new Transaction({
			id: 1,
			description: "Aluguel atrasado",
			amount: 1200,
			dueDate: today.subtract(2, "day"),
			type: TransactionType.EXPENSE,
			categoryIds: [1],
		})
		const dueToday = new Transaction({
			id: 2,
			description: "Freela hoje",
			amount: 500,
			dueDate: today,
			type: TransactionType.INCOME,
			categoryIds: [2],
		})
		const upcoming = new Transaction({
			id: 3,
			description: "Internet futura",
			amount: 120,
			dueDate: today.add(3, "day"),
			type: TransactionType.EXPENSE,
			categoryIds: [1],
		})

		await renderPendingList([upcoming, dueToday, overdue])

		expect(screen.getByText(/A pagar:.*1\.320,00/)).toBeTruthy()
		expect(screen.getByText(/A receber:.*500,00/)).toBeTruthy()
		expect(screen.getByText(`Vencida ${overdue.dueDate.format("DD/MM")}`)).toBeTruthy()
		expect(screen.getByText("Vence hoje")).toBeTruthy()
		expect(screen.getByText(`Vence ${upcoming.dueDate.format("DD/MM")}`)).toBeTruthy()
		expect(screen.getAllByText("Moradia")).toHaveLength(2)
		expect(screen.getByText("Salário")).toBeTruthy()

		const rows = screen.getAllByTestId(/^pending-transaction-row-/)
		expect(rows.map((node) => node.props.testID)).toEqual([
			"pending-transaction-row-1",
			"pending-transaction-row-2",
			"pending-transaction-row-3",
		])
	})

	it("marks transaction as paid, disables button while pending, and displays success toast", async () => {
		let resolveUpdate: (() => void) | undefined
		mockUpdate.mockImplementation(
			() =>
				new Promise<void>((resolve) => {
					resolveUpdate = resolve
				})
		)

		const tx = new Transaction({
			id: 10,
			description: "Conta de luz",
			amount: 150,
			dueDate: dayjs().add(1, "day"),
			type: TransactionType.EXPENSE,
			categoryIds: [1],
		})

		await renderPendingList([tx])

		const payButton = screen.getByRole("button", { name: "Marcar Conta de luz como pago" })
		fireEvent.press(payButton)

		await waitFor(() => expect(payButton.props.accessibilityState?.disabled).toBe(true))
		fireEvent.press(payButton)
		expect(mockUpdate).toHaveBeenCalledTimes(1)

		const [updatedTx] = mockUpdate.mock.calls[0]
		expect(updatedTx).toBeInstanceOf(Transaction)
		expect(updatedTx.id).toBe(10)
		expect(updatedTx.paymentDate).not.toBeNull()

		resolveUpdate?.()

		await waitFor(() => expect(toast.success).toHaveBeenCalled())
	})

	it("shows error toast when marking transaction as paid fails", async () => {
		mockUpdate.mockRejectedValueOnce(new Error("Falha ao atualizar"))

		const tx = new Transaction({
			id: 11,
			description: "Água",
			amount: 75,
			dueDate: dayjs().add(1, "day"),
			type: TransactionType.EXPENSE,
		})

		await renderPendingList([tx])

		await fireEvent.press(screen.getByRole("button", { name: "Marcar Água como pago" }))

		await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Falha ao atualizar"))
	})
})
