import { Category, Planning, Transaction, TransactionFilterType, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import { CategoriesPage } from "./categories.page"

jest.setTimeout(15000)

const mockUseFetchTransactions = jest.fn()
const mockUseFetchPlanningsByPeriod = jest.fn()
const mockUseFetchCategories = jest.fn()

const mockPeriodDate = dayjs("2026-04-01")
const mockPeriodStartDate = mockPeriodDate.startOf("month")
const mockPeriodEndDate = mockPeriodDate.endOf("month")

const mockCategories: Category[] = [
	new Category({ id: 1, name: "Alimentação", color: "orange", monthlyLimit: 600 }),
	new Category({ id: 2, name: "Transporte", color: "blue", monthlyLimit: null }),
]

const mockTransactions: Transaction[] = [
	new Transaction({
		id: 1,
		description: "Supermercado",
		amount: 250,
		type: TransactionType.EXPENSE,
		dueDate: dayjs("2026-04-10"),
		categoryIds: [1],
	}),
]

const mockPlannings: Planning[] = [new Planning({ id: 1, categoryId: 1, amount: 500, month: 3, year: 2026 })]

jest.mock("@cash-fluence/core/react", () => ({
	usePeriodFilterContext: () => ({
		month: 3,
		year: 2026,
		date: mockPeriodDate,
		startDate: mockPeriodStartDate,
		endDate: mockPeriodEndDate,
	}),
	useFetchTransactions: (options: unknown) => mockUseFetchTransactions(options),
	useFetchPlanningsByPeriod: (options: unknown) => mockUseFetchPlanningsByPeriod(options),
	useFetchCategories: () => mockUseFetchCategories(),
	useUpdateCategory: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDeleteCategory: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDelayedLoading: (isLoading: boolean) => isLoading,
}))

describe("CategoriesPage", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockUseFetchTransactions.mockReturnValue({ data: mockTransactions })
		mockUseFetchPlanningsByPeriod.mockReturnValue({ data: mockPlannings })
		mockUseFetchCategories.mockReturnValue({ data: mockCategories, isLoading: false })
	})

	it("fetches period DUE_DATE transactions, plannings, and categories and computes spent per category", async () => {
		await render(<CategoriesPage />)

		expect(mockUseFetchTransactions).toHaveBeenCalledWith({
			startDate: mockPeriodStartDate,
			endDate: mockPeriodEndDate,
			filterType: TransactionFilterType.DUE_DATE,
		})
		expect(mockUseFetchPlanningsByPeriod).toHaveBeenCalledWith({ month: 3, year: 2026 })

		expect(screen.getByText("Alimentação")).toBeTruthy()
		expect(screen.getByText(/Gasto:\s*R\$\s*250,00\s*\/\s*Limite:\s*R\$\s*600,00/)).toBeTruthy()
		expect(screen.getByText("Transporte")).toBeTruthy()
		expect(screen.getByText("Sem limite")).toBeTruthy()
	})

	it("filters categories by search input and shows empty search message", async () => {
		await render(<CategoriesPage />)

		await fireEvent.changeText(screen.getByLabelText("Buscar categoria"), "ali")
		expect(screen.getByText("Alimentação")).toBeTruthy()
		expect(screen.queryByText("Transporte")).toBeNull()

		await fireEvent.changeText(screen.getByLabelText("Buscar categoria"), "inexistente")
		expect(screen.getByText("Nenhuma categoria corresponde à busca")).toBeTruthy()
	})

	it("opens CategoryFormModal for create and edit", async () => {
		await render(<CategoriesPage />)

		await fireEvent.press(screen.getByRole("button", { name: "Nova categoria" }))
		expect(screen.getByText("Crie uma nova categoria para suas transações.")).toBeTruthy()
		await fireEvent.press(screen.getByRole("button", { name: "Fechar" }))

		await fireEvent.press(screen.getByRole("button", { name: "Editar Alimentação" }))
		expect(screen.getByText("Editar categoria")).toBeTruthy()
		expect(screen.getByLabelText("Nome").props.value).toBe("Alimentação")
	})

	it("renders empty state when there are no categories", async () => {
		mockUseFetchCategories.mockReturnValue({ data: [], isLoading: false })
		await render(<CategoriesPage />)

		expect(screen.getByText("Nenhuma categoria encontrada")).toBeTruthy()
	})
})
