import { Category, Planning } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import { toast } from "sonner-native"
import { PlanningCard } from "./planning-card.component"

jest.setTimeout(15000)

const mockDeleteAsync = jest.fn()
let mockIsDeleting = false
const mockCategory = new Category({ id: 2, name: "Alimentação", color: "orange" })

jest.mock("@cash-fluence/core/react", () => ({
	useFetchOneCategory: () => ({ data: mockCategory }),
	useDeletePlanning: () => ({
		mutateAsync: mockDeleteAsync,
		isPending: mockIsDeleting,
	}),
}))

describe("PlanningCard", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsDeleting = false
		mockDeleteAsync.mockResolvedValue(undefined)
	})

	it("renders category name, planned amount, spent amount, and utilization percentage", async () => {
		const plan = new Planning({ id: 1, categoryId: 2, amount: 1000, month: 3, year: 2026 })

		await render(<PlanningCard plan={plan} spent={450} />)

		expect(screen.getByText("Alimentação")).toBeTruthy()
		expect(screen.getByText(/Planejado:\s*R\$\s*1\.000,00/)).toBeTruthy()
		expect(screen.getByText(/Gasto:\s*R\$\s*450,00/)).toBeTruthy()
		expect(screen.getByText("45% utilizado")).toBeTruthy()
		expect(screen.getByTestId("planning-progress-bar").props.accessibilityValue).toEqual({
			min: 0,
			max: 100,
			now: 45,
		})
	})

	it("shows exceeded label when spent exceeds planned amount", async () => {
		const plan = new Planning({ id: 1, categoryId: 2, amount: 500, month: 3, year: 2026 })

		await render(<PlanningCard plan={plan} spent={650} />)

		expect(screen.getByText(/Excedeu\s*R\$\s*150,00/)).toBeTruthy()
	})

	it("calls onEdit when edit button is pressed", async () => {
		const onEdit = jest.fn()
		const plan = new Planning({ id: 1, categoryId: 2, amount: 500, month: 3, year: 2026 })

		await render(<PlanningCard plan={plan} spent={0} onEdit={onEdit} />)

		await fireEvent.press(screen.getByRole("button", { name: "Editar planejamento Alimentação" }))
		expect(onEdit).toHaveBeenCalledWith(plan)
	})

	it("deletes planning after ConfirmDialog confirmation and handles errors", async () => {
		const plan = new Planning({ id: 1, categoryId: 2, amount: 500, month: 3, year: 2026 })

		await render(<PlanningCard plan={plan} spent={100} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir planejamento Alimentação" }))
		expect(screen.getByText("Excluir planejamento?")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(mockDeleteAsync).toHaveBeenCalledWith(plan)
			expect(toast.success).toHaveBeenCalledWith("Planejamento excluído com sucesso")
		})

		mockDeleteAsync.mockRejectedValueOnce(new Error("Erro ao excluir"))
		await fireEvent.press(screen.getByRole("button", { name: "Excluir planejamento Alimentação" }))
		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Erro ao excluir")
		})
	})

	it("disables delete confirmation button while deletion is pending", async () => {
		const plan = new Planning({ id: 2, categoryId: 2, amount: 500, month: 3, year: 2026 })
		const { rerender } = await render(<PlanningCard plan={plan} spent={100} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir planejamento Alimentação" }))
		mockIsDeleting = true
		await rerender(<PlanningCard plan={plan} spent={100} />)

		expect(screen.getByRole("button", { name: "Excluir" }).props.accessibilityState?.disabled).toBe(true)
	})
})
