import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import dayjs from "dayjs"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { PeriodFilterProvider } from "../../contexts/period-filter.context"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Transaction } from "../../transactions/entities/transaction.model"
import { Category } from "../entities/category.model"
import { Categories } from "./categories.page"

const mocks = vi.hoisted(() => ({
	getAll: vi.fn(),
	getTransactionsByDueDateOrCreationDate: vi.fn(),
	getByDate: vi.fn(),
}))

vi.mock("@tauri-apps/plugin-sql", () => ({
	default: { load: vi.fn(async () => ({ select: vi.fn(), execute: vi.fn() })) },
}))

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(async () => undefined) }))

vi.mock("../services/category-service-impl", () => ({
	categoryService: {
		getAll: mocks.getAll,
		save: vi.fn(),
		update: vi.fn(),
		delete: vi.fn(),
		getById: vi.fn(),
	},
}))

vi.mock("../../transactions/services/transactions-service-impl", () => ({
	transactionsService: { getTransactionsByDueDateOrCreationDate: mocks.getTransactionsByDueDateOrCreationDate },
}))

vi.mock("../../plannings/services/plannings-service-impl", () => ({
	planningsService: { getByDate: mocks.getByDate },
}))

vi.mock("../../hooks/use-delete-category.hook", () => ({
	useDeleteCategory: () => ({ mutateAsync: vi.fn() }),
}))

vi.mock("../../dashboard/components/category-progress-chart.component", () => ({
	CategoryProgressChart: ({ spent, limit }: { spent: number; limit: number }) => (
		<div data-testid="progress-chart">{`${spent}/${limit}`}</div>
	),
}))

const categories = [
	new Category({ id: 1, name: "Saúde", color: "red", monthlyLimit: 100 }),
	new Category({ id: 2, name: "Café da manhã", color: "amber" }),
	new Category({ id: 3, name: "Transporte", color: "blue" }),
]

function renderCategories() {
	const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
	return render(
		<QueryClientProvider client={queryClient}>
			<PeriodFilterProvider>
				<Categories />
			</PeriodFilterProvider>
		</QueryClientProvider>
	)
}

describe("Categories", () => {
	beforeEach(() => {
		mocks.getAll.mockReset().mockResolvedValue(categories)
		mocks.getTransactionsByDueDateOrCreationDate.mockReset().mockResolvedValue([])
		mocks.getByDate.mockReset().mockResolvedValue([])
	})

	it("filters categories as the user types without refetching", async () => {
		const user = userEvent.setup()
		renderCategories()

		expect(await screen.findByText("Saúde")).toBeInTheDocument()
		expect(screen.getByText("Café da manhã")).toBeInTheDocument()
		expect(screen.getByText("Transporte")).toBeInTheDocument()

		const search = screen.getByLabelText("Buscar categoria")
		await user.type(search, " SAUDE ")

		expect(screen.getByText("Saúde")).toBeInTheDocument()
		expect(screen.queryByText("Café da manhã")).not.toBeInTheDocument()
		expect(screen.queryByText("Transporte")).not.toBeInTheDocument()
		expect(mocks.getAll).toHaveBeenCalledTimes(1)

		await user.clear(search)
		expect(screen.getByText("Transporte")).toBeInTheDocument()
		expect(mocks.getAll).toHaveBeenCalledTimes(1)
	})

	it("shows a specific message when the search has no matches", async () => {
		const user = userEvent.setup()
		renderCategories()

		await screen.findByText("Saúde")
		await user.type(screen.getByLabelText("Buscar categoria"), "inexistente")

		expect(screen.getByText("Nenhuma categoria corresponde à busca")).toBeInTheDocument()
		expect(screen.queryByText("Saúde")).not.toBeInTheDocument()
	})

	it("shows the empty-list message when there are no categories", async () => {
		mocks.getAll.mockResolvedValue([])
		renderCategories()

		expect(await screen.findByText("Nenhuma categoria encontrada")).toBeInTheDocument()
	})

	it("passes the projected spent amount computed once to the category card", async () => {
		mocks.getTransactionsByDueDateOrCreationDate.mockResolvedValue([
			new Transaction({
				amount: 42.5,
				dueDate: dayjs(),
				description: "Consulta",
				type: TransactionType.EXPENSE,
				categoryIds: [1],
			}),
		])
		renderCategories()

		await waitFor(() => {
			expect(screen.getByTestId("progress-chart")).toHaveTextContent("42.5/100")
		})
	})
})
