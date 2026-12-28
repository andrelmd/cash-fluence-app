import {
	type BalanceValues,
	type CategoryExpenseSummary,
	type CoreServices,
	Transaction,
	TransactionType,
} from "@cash-fluence/core"
import { CoreServicesProvider, useDashboardData } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { ThemeProvider } from "../../contexts/theme.context"
import { DashboardPage } from "./dashboard.page"

dayjs.locale("pt-br")

jest.mock("@cash-fluence/core/react", () => {
	const actual = jest.requireActual<typeof import("@cash-fluence/core/react")>("@cash-fluence/core/react")
	return {
		...actual,
		useDashboardData: jest.fn(),
	}
})

const makeValues = (paid: number, projected: number): BalanceValues => ({ paid, projected })

const makeCategoryExpense = (overrides: Partial<CategoryExpenseSummary> = {}): CategoryExpenseSummary => ({
	categoryId: 1,
	name: "Alimentação",
	color: "amber",
	planned: 200,
	plannedSource: "planning",
	projected: 240,
	realized: 120,
	percentage: 120,
	remaining: -40,
	exceededAmount: 40,
	...overrides,
})

const pendingTransaction = new Transaction({
	id: 1,
	amount: 80,
	description: "Conta de luz",
	dueDate: dayjs("2026-01-10"),
	type: TransactionType.EXPENSE,
	categoryIds: [1],
})

const mockCoreServices = {
	transactionsService: {
		update: jest.fn(),
	},
} as unknown as CoreServices

const renderDashboardPage = async () => {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
	})
	return render(
		<ThemeProvider>
			<CoreServicesProvider services={mockCoreServices}>
				<QueryClientProvider client={queryClient}>
					<DashboardPage />
				</QueryClientProvider>
			</CoreServicesProvider>
		</ThemeProvider>
	)
}

describe("DashboardPage", () => {
	it("renders summary cards, balance chart, pending transactions and category expenses", async () => {
		jest.mocked(useDashboardData).mockReturnValue({
			date: dayjs("2026-01-01").locale("pt-br"),
			startDate: dayjs("2026-01-01"),
			endDate: dayjs("2026-01-31"),
			openingBalance: 500,
			summary: {
				income: makeValues(1000, 1200),
				expense: makeValues(300, 450),
				balance: makeValues(700, 750),
			},
			categories: [{ id: 1, name: "Alimentação", color: "amber", monthlyLimit: 100 }],
			pendingTransactions: [pendingTransaction],
			isLoading: false,
			resultSeries: [{ date: "01/01", day: 1, realized: 100, projected: 150 }],
			balanceSeries: [{ date: "01/01", day: 1, realized: 600, projected: 650 }],
			categoryExpenses: [makeCategoryExpense()],
		} as ReturnType<typeof useDashboardData>)

		await renderDashboardPage()

		expect(screen.getByText("Entradas")).toBeTruthy()
		expect(screen.getByText("Saídas")).toBeTruthy()
		expect(screen.getByText("Saldo do mês")).toBeTruthy()
		expect(screen.getAllByText("Saldo em conta").length).toBeGreaterThanOrEqual(1)
		expect(screen.getByText("Lançamentos pendentes")).toBeTruthy()
		expect(screen.getByText("Conta de luz")).toBeTruthy()
		expect(screen.getByText("Gastos por categoria")).toBeTruthy()
		expect(screen.getByText(/Excedeu.*40,00/)).toBeTruthy()
	})
})
