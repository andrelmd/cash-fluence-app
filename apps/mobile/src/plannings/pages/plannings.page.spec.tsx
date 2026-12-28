import { Category, Planning, Transaction, TransactionFilterType, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import { PlanningsPage } from "./plannings.page"

jest.setTimeout(15000)

const mockUseFetchPlanningsByPeriod = jest.fn()
const mockUseFetchTransactions = jest.fn()

const mockPeriodDate = dayjs("2026-04-01")
const mockPeriodStartDate = mockPeriodDate.startOf("month")
const mockPeriodEndDate = mockPeriodDate.endOf("month")

const mockCategory = new Category({ id: 1, name: "Alimentação", color: "orange" })
const mockPlannings: Planning[] = [new Planning({ id: 10, categoryId: 1, amount: 800, month: 3, year: 2026 })]
const mockTransactions: Transaction[] = [
	new Transaction({
		id: 1,
		description: "Mercado",
		amount: 320,
		type: TransactionType.EXPENSE,
		dueDate: dayjs("2026-04-12"),
		categoryIds: [1],
	}),
]

jest.mock("@cash-fluence/core/react", () => ({
	usePeriodFilterContext: () => ({
		month: 3,
		year: 2026,
		date: mockPeriodDate,
		startDate: mockPeriodStartDate,
		endDate: mockPeriodEndDate,
	}),
	useFetchPlanningsByPeriod: (options: unknown) => mockUseFetchPlanningsByPeriod(options),
	useFetchTransactions: (options: unknown) => mockUseFetchTransactions(options),
	useFetchCategories: () => ({ data: [mockCategory] }),
	useFetchOneCategory: () => ({ data: mockCategory }),
	useUpdatePlanning: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDeletePlanning: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDelayedLoading: (isLoading: boolean) => isLoading,
}))

describe("PlanningsPage", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockUseFetchPlanningsByPeriod.mockReturnValue({ data: mockPlannings, isLoading: false })
		mockUseFetchTransactions.mockReturnValue({ data: mockTransactions })
	})

	it("renders period plannings with spent progress from period DUE_DATE transactions", async () => {
		await render(<PlanningsPage />)

		expect(mockUseFetchPlanningsByPeriod).toHaveBeenCalledWith({ month: 3, year: 2026 })
		expect(mockUseFetchTransactions).toHaveBeenCalledWith({
			startDate: mockPeriodStartDate,
			endDate: mockPeriodEndDate,
			filterType: TransactionFilterType.DUE_DATE,
		})

		expect(screen.getByText("Alimentação")).toBeTruthy()
		expect(screen.getByText(/Gasto:\s*R\$\s*320,00\s*\/\s*Planejado:\s*R\$\s*800,00/)).toBeTruthy()
		expect(screen.getByText("40% utilizado")).toBeTruthy()
	})

	it("opens PlanningFormModal for create and edit", async () => {
		await render(<PlanningsPage />)

		await fireEvent.press(screen.getByRole("button", { name: "Novo planejamento" }))
		expect(screen.getByText("Crie um novo planejamento para seus gastos.")).toBeTruthy()
		await fireEvent.press(screen.getByRole("button", { name: "Fechar" }))

		await fireEvent.press(screen.getByRole("button", { name: "Editar planejamento Alimentação" }))
		expect(screen.getByText("Editar planejamento")).toBeTruthy()
		expect(screen.getByLabelText("Valor planejado (R$)").props.value).toBe("800,00")
	})

	it("renders empty state when there are no plannings", async () => {
		mockUseFetchPlanningsByPeriod.mockReturnValue({ data: [], isLoading: false })
		await render(<PlanningsPage />)

		expect(screen.getByText("Nenhum planejamento encontrado")).toBeTruthy()
	})
})
