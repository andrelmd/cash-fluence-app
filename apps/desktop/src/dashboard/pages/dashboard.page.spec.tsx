import { BalanceValues, CategoryExpenseSummary, CoreServices, Transaction, TransactionType } from "@cash-fluence/core"
import { CoreServicesProvider, useDashboardData } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import dayjs from "dayjs"
import { describe, expect, it, vi } from "vitest"
import { Dashboard } from "./dashboard.page"

vi.mock("../../components/ui/date-filter.component", () => ({
	DateFilter: () => <div data-testid="date-filter" />,
}))

vi.mock("@cash-fluence/core/react", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@cash-fluence/core/react")>()
	return {
		...actual,
		useDashboardData: vi.fn(),
	}
})

const values = (paid: number, projected: number): BalanceValues => ({ paid, projected })

const category = (overrides: Partial<CategoryExpenseSummary>): CategoryExpenseSummary => ({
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

const pending = new Transaction({
	id: 1,
	amount: 80,
	description: "Conta de luz",
	dueDate: dayjs("2026-01-10"),
	type: TransactionType.EXPENSE,
	categoryIds: [1],
})

const mockCoreServices = {
	transactionsService: {
		update: vi.fn(),
	},
} as unknown as CoreServices

const renderDashboard = () => {
	const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
	return render(
		<CoreServicesProvider services={mockCoreServices}>
			<QueryClientProvider client={queryClient}>
				<Dashboard />
			</QueryClientProvider>
		</CoreServicesProvider>
	)
}

describe("Dashboard", () => {
	it("shows paid and projected totals, budget status and pending transactions", () => {
		vi.mocked(useDashboardData).mockReturnValue({
			date: dayjs("2026-01-01"),
			startDate: dayjs("2026-01-01"),
			endDate: dayjs("2026-01-31"),
			openingBalance: 500,
			summary: {
				income: values(1000, 1200),
				expense: values(300, 450),
				balance: values(700, 750),
			},
			categories: [{ id: 1, name: "Alimentação", color: "amber", monthlyLimit: 100 }],
			pendingTransactions: [pending],
			isLoading: false,
			resultSeries: [],
			balanceSeries: [],
			categoryExpenses: [
				category({}),
				category({
					categoryId: 2,
					name: "Lazer",
					color: "green",
					planned: null,
					plannedSource: null,
					projected: 30,
					realized: 10,
					percentage: null,
					remaining: null,
					exceededAmount: 0,
				}),
			],
		} as ReturnType<typeof useDashboardData>)

		renderDashboard()

		expect(screen.getByText("Entradas")).toBeInTheDocument()
		expect(screen.getAllByText("Pago")).toHaveLength(3)
		expect(screen.getByText("Previsto: R$ 1.200,00")).toBeInTheDocument()
		expect(screen.getByText("Planejado no mês: R$ 200,00")).toBeInTheDocument()
		expect(screen.getByText("Excedeu R$ 40,00")).toBeInTheDocument()
		expect(screen.getByText("Sem limite")).toBeInTheDocument()
		expect(screen.getByText("Conta de luz")).toBeInTheDocument()
		expect(screen.getByText("A pagar: R$ 80,00")).toBeInTheDocument()
		expect(screen.getByText(/Saldo inicial de R\$ 500,00 mais os pagamentos do mês/)).toBeInTheDocument()
	})

	it("switches the main chart between balance and month result", async () => {
		const user = userEvent.setup()
		vi.mocked(useDashboardData).mockReturnValue({
			date: dayjs("2026-01-01"),
			startDate: dayjs("2026-01-01"),
			endDate: dayjs("2026-01-31"),
			openingBalance: 0,
			summary: { income: values(0, 0), expense: values(0, 0), balance: values(0, 0) },
			categories: [],
			pendingTransactions: [],
			isLoading: false,
			resultSeries: [],
			balanceSeries: [],
			categoryExpenses: [],
		} as ReturnType<typeof useDashboardData>)

		renderDashboard()

		expect(screen.getByRole("radio", { name: "Saldo em conta" })).toHaveAttribute("data-state", "on")
		await user.click(screen.getByRole("radio", { name: "Resultado do mês" }))

		expect(
			screen.getByText(
				/Soma acumulada de entradas e saídas com vencimento no mês\. Pago considera os lançamentos já quitados; previsto inclui todos\./
			)
		).toBeInTheDocument()
	})
})
