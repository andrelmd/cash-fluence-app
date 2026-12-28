import { Category, Recurrence, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import { toast } from "sonner-native"
import { RecurrenceCard } from "./recurrence-card.component"

jest.setTimeout(15000)

const mockDeleteAsync = jest.fn()
let mockIsDeleting = false
const mockCategories: Category[] = [
	new Category({ id: 1, name: "Moradia", color: "blue" }),
	new Category({ id: 2, name: "Assinaturas", color: "purple" }),
]

jest.mock("@cash-fluence/core/react", () => ({
	useFetchCategories: () => ({ data: mockCategories }),
	useDeleteRecurrence: () => ({
		mutateAsync: mockDeleteAsync,
		isPending: mockIsDeleting,
	}),
}))

describe("RecurrenceCard", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsDeleting = false
		mockDeleteAsync.mockResolvedValue(undefined)
	})

	it("renders RefreshCcw icon, description, categories, day label, and formatted amount", async () => {
		const recurrence = new Recurrence({
			id: 1,
			description: "Aluguel",
			amount: 1800,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-05"),
			categoryIds: [1],
		})

		await render(<RecurrenceCard recurrence={recurrence} />)

		expect(screen.getByTestId("lucide-RefreshCcw")).toBeTruthy()
		expect(screen.getByText("Aluguel")).toBeTruthy()
		expect(screen.getByText("Moradia")).toBeTruthy()
		expect(screen.getByText("Todo dia 5")).toBeTruthy()
		expect(screen.getByText(/-R\$\s*1\.800,00/)).toBeTruthy()
	})

	it("calls onEdit when edit button is pressed", async () => {
		const onEdit = jest.fn()
		const recurrence = new Recurrence({
			id: 2,
			description: "Salário",
			amount: 6000,
			type: TransactionType.INCOME,
			dueDate: dayjs("2026-04-01"),
		})

		await render(<RecurrenceCard recurrence={recurrence} onEdit={onEdit} />)

		expect(screen.getByText(/\+R\$\s*6\.000,00/)).toBeTruthy()
		await fireEvent.press(screen.getByRole("button", { name: "Editar Salário" }))
		expect(onEdit).toHaveBeenCalledWith(recurrence)
	})

	it("deletes recurrence after ConfirmDialog confirmation and shows error toast on failure", async () => {
		const recurrence = new Recurrence({
			id: 3,
			description: "Streaming",
			amount: 49.9,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-12"),
		})

		await render(<RecurrenceCard recurrence={recurrence} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Streaming" }))
		expect(screen.getByText("Excluir recorrência?")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(mockDeleteAsync).toHaveBeenCalledWith(recurrence)
			expect(toast.success).toHaveBeenCalledWith("Recorrência excluída com sucesso")
		})

		mockDeleteAsync.mockRejectedValueOnce(new Error("Erro ao excluir recorrência"))
		await fireEvent.press(screen.getByRole("button", { name: "Excluir Streaming" }))
		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Erro ao excluir recorrência")
		})
	})

	it("disables delete confirmation button while deletion is pending", async () => {
		const recurrence = new Recurrence({
			id: 4,
			description: "Academia",
			amount: 120,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-08"),
		})
		const { rerender } = await render(<RecurrenceCard recurrence={recurrence} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Academia" }))
		mockIsDeleting = true
		await rerender(<RecurrenceCard recurrence={recurrence} />)

		expect(screen.getByRole("button", { name: "Excluir" }).props.accessibilityState?.disabled).toBe(true)
	})
})
