import { Category, Transaction, TransactionFilterType, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import { TransactionsPage } from "./transactions.page"

jest.setTimeout(15000)

const mockOpenEditTransaction = jest.fn()
const mockUseFetchTransactions = jest.fn()
const mockUseFetchOpeningBalance = jest.fn()

const mockCategories: Category[] = [
	new Category({ id: 1, name: "Alimentação", color: "orange" }),
	new Category({ id: 2, name: "Moradia", color: "blue" }),
]

const sampleTransactions: Transaction[] = [
	new Transaction({
		id: 1,
		description: "Supermercado",
		amount: 200,
		type: TransactionType.EXPENSE,
		dueDate: dayjs("2026-04-10"),
		paymentDate: dayjs("2026-04-10"),
		categoryIds: [1],
	}),
	new Transaction({
		id: 2,
		description: "Aluguel",
		amount: 1500,
		type: TransactionType.EXPENSE,
		dueDate: dayjs("2026-04-05"),
		paymentDate: null,
		categoryIds: [2],
	}),
]

const mockPeriodDate = dayjs("2026-04-01")
const mockPeriodStartDate = mockPeriodDate.startOf("month")
const mockPeriodEndDate = mockPeriodDate.endOf("month")

jest.mock("@cash-fluence/core/react", () => ({
	usePeriodFilterContext: () => ({
		month: 3,
		year: 2026,
		date: mockPeriodDate,
		startDate: mockPeriodStartDate,
		endDate: mockPeriodEndDate,
	}),
	useFetchTransactions: (options: unknown) => mockUseFetchTransactions(options),
	useFetchOpeningBalance: (startDate: unknown) => mockUseFetchOpeningBalance(startDate),
	useFetchCategories: () => ({ data: mockCategories }),
	useUpdateTransaction: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDeleteTransaction: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDelayedLoading: (isLoading: boolean) => isLoading,
}))

jest.mock("../../contexts/transaction-modal.context", () => ({
	useTransactionModal: () => ({
		openEditTransaction: mockOpenEditTransaction,
	}),
}))

describe("TransactionsPage", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockUseFetchTransactions.mockReturnValue({ data: sampleTransactions, isLoading: false })
		mockUseFetchOpeningBalance.mockReturnValue({ data: 1200, isLoading: false })
	})

	it("renders opening balance, filter controls, and transaction cards", async () => {
		await render(<TransactionsPage />)

		expect(screen.getByText("Saldo inicial do mês")).toBeTruthy()
		expect(screen.getByText(/R\$\s*1\.200,00/)).toBeTruthy()
		expect(screen.getByText("Supermercado")).toBeTruthy()
		expect(screen.getByText("Aluguel")).toBeTruthy()
	})

	it("switches query-level filterType between Todas, Vencem, and Compras", async () => {
		await render(<TransactionsPage />)

		expect(mockUseFetchTransactions).toHaveBeenLastCalledWith(
			expect.objectContaining({ filterType: TransactionFilterType.ALL })
		)

		await fireEvent.press(screen.getByRole("button", { name: "Vencem" }))
		expect(mockUseFetchTransactions).toHaveBeenLastCalledWith(
			expect.objectContaining({ filterType: TransactionFilterType.DUE_DATE })
		)

		await fireEvent.press(screen.getByRole("button", { name: "Compras" }))
		expect(mockUseFetchTransactions).toHaveBeenLastCalledWith(
			expect.objectContaining({ filterType: TransactionFilterType.CREATE_DATE })
		)
	})

	it("filters transactions by search text and payment status", async () => {
		await render(<TransactionsPage />)

		await fireEvent.changeText(screen.getByLabelText("Buscar transação"), "super")
		expect(screen.getByText("Supermercado")).toBeTruthy()
		expect(screen.queryByText("Aluguel")).toBeNull()

		await fireEvent.changeText(screen.getByLabelText("Buscar transação"), "")
		await fireEvent.press(screen.getByRole("button", { name: "Pendentes" }))
		expect(screen.queryByText("Supermercado")).toBeNull()
		expect(screen.getByText("Aluguel")).toBeTruthy()
	})

	it("opens edit modal via useTransactionModal when edit button is pressed", async () => {
		await render(<TransactionsPage />)

		await fireEvent.press(screen.getByRole("button", { name: "Editar Supermercado" }))
		expect(mockOpenEditTransaction).toHaveBeenCalledWith(sampleTransactions[0])
	})

	it("renders empty state when no transactions match", async () => {
		mockUseFetchTransactions.mockReturnValue({ data: [], isLoading: false })
		await render(<TransactionsPage />)

		expect(screen.getByText("Nenhuma transação encontrada")).toBeTruthy()
	})
})
