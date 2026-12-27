import { Category, Recurrence, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import { RecurrencesPage } from "./recurrences.page"

jest.setTimeout(15000)

const mockUseFetchRecurrences = jest.fn()

const mockCategories: Category[] = [new Category({ id: 1, name: "Moradia", color: "blue" })]
const mockRecurrences: Recurrence[] = [
	new Recurrence({
		id: 1,
		description: "Aluguel",
		amount: 1800,
		type: TransactionType.EXPENSE,
		dueDate: dayjs("2026-04-05"),
		categoryIds: [1],
	}),
]

jest.mock("@cash-fluence/core/react", () => ({
	useFetchRecurrences: () => mockUseFetchRecurrences(),
	useFetchCategories: () => ({ data: mockCategories }),
	useUpdateRecurrence: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useUpdateTransaction: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDeleteRecurrence: () => ({ mutateAsync: jest.fn(), isPending: false }),
	useDelayedLoading: (isLoading: boolean) => isLoading,
}))

describe("RecurrencesPage", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockUseFetchRecurrences.mockReturnValue({ data: mockRecurrences, isLoading: false })
	})

	it("renders recurrence cards from useFetchRecurrences", async () => {
		await render(<RecurrencesPage />)

		expect(screen.getByText("Aluguel")).toBeTruthy()
		expect(screen.getByText("Moradia")).toBeTruthy()
		expect(screen.getByText("Todo dia 5")).toBeTruthy()
	})

	it("opens RecurrenceFormModal for create and edit", async () => {
		await render(<RecurrencesPage />)

		await fireEvent.press(screen.getByRole("button", { name: "Nova recorrência" }))
		expect(screen.getByText("Crie uma nova recorrência ou edite uma já existente.")).toBeTruthy()
		await fireEvent.press(screen.getByRole("button", { name: "Fechar" }))

		await fireEvent.press(screen.getByRole("button", { name: "Editar Aluguel" }))
		expect(screen.getByText("Editar recorrência")).toBeTruthy()
		expect(screen.getByLabelText("Descrição").props.value).toBe("Aluguel")
	})

	it("renders empty state when there are no recurrences", async () => {
		mockUseFetchRecurrences.mockReturnValue({ data: [], isLoading: false })
		await render(<RecurrencesPage />)

		expect(screen.getByText("Nenhuma recorrência encontrada")).toBeTruthy()
	})
})
