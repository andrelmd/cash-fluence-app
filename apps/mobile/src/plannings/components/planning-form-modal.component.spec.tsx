import { Category, Planning } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import { toast } from "sonner-native"
import { PlanningFormModal } from "./planning-form-modal.component"

jest.setTimeout(15000)

const mockUpdateAsync = jest.fn()
let mockIsPending = false

const mockCategories: Category[] = [
	new Category({ id: 1, name: "Alimentação", color: "orange" }),
	new Category({ id: 2, name: "Lazer", color: "blue" }),
]

jest.mock("@cash-fluence/core/react", () => ({
	usePeriodFilterContext: () => ({ month: 5, year: 2026 }),
	useFetchCategories: () => ({ data: mockCategories }),
	useUpdatePlanning: () => ({
		mutateAsync: mockUpdateAsync,
		isPending: mockIsPending,
	}),
}))

describe("PlanningFormModal", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsPending = false
		mockUpdateAsync.mockResolvedValue(undefined)
	})

	it("resets form inputs whenever open transitions to true and defaults month/year from PeriodFilterContext", async () => {
		const onOpenChange = jest.fn()
		const { rerender } = await render(<PlanningFormModal open planning={null} onOpenChange={onOpenChange} />)

		expect(screen.getByLabelText("Ano").props.value).toBe("2026")
		await fireEvent.changeText(screen.getByLabelText("Valor planejado (R$)"), "30000")

		await rerender(<PlanningFormModal open={false} planning={null} onOpenChange={onOpenChange} />)
		await rerender(<PlanningFormModal open planning={null} onOpenChange={onOpenChange} />)

		expect(screen.getByLabelText("Valor planejado (R$)").props.value).toBe("")
		expect(screen.getByLabelText("Ano").props.value).toBe("2026")
	})

	it("validates required amount >= R$ 1,00 and categoryId", async () => {
		await render(<PlanningFormModal open planning={null} onOpenChange={jest.fn()} />)

		await fireEvent.changeText(screen.getByLabelText("Valor planejado (R$)"), "50")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(screen.getByText("Valor inválido")).toBeTruthy()
			expect(screen.getByText("Selecione uma categoria válida")).toBeTruthy()
		})
		expect(mockUpdateAsync).not.toHaveBeenCalled()
	})

	it("creates a planning and submits to useUpdatePlanning", async () => {
		const onOpenChange = jest.fn()
		await render(<PlanningFormModal open planning={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Valor planejado (R$)"), "150000")
		await fireEvent.press(screen.getByRole("button", { name: "Categoria" }))
		await fireEvent.press(screen.getByRole("button", { name: "Alimentação" }))

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateAsync).toHaveBeenCalledTimes(1)
		})

		const submitted = mockUpdateAsync.mock.calls[0][0] as Planning
		expect(submitted).toBeInstanceOf(Planning)
		expect(submitted.amount).toBe(1500)
		expect(submitted.categoryId).toBe(1)
		expect(submitted.month).toBe(5)
		expect(submitted.year).toBe(2026)
		expect(onOpenChange).toHaveBeenCalledWith(false)
		expect(toast.success).toHaveBeenCalledWith("Planejamento salvo com sucesso")
	})

	it("populates existing planning on edit and shows error toast on failure", async () => {
		const existing = new Planning({ id: 8, amount: 400, categoryId: 2, month: 2, year: 2026 })
		mockUpdateAsync.mockRejectedValueOnce(new Error("Falha ao salvar planejamento"))
		const onOpenChange = jest.fn()

		await render(<PlanningFormModal open planning={existing} onOpenChange={onOpenChange} />)

		expect(screen.getByText("Editar planejamento")).toBeTruthy()
		expect(screen.getByLabelText("Valor planejado (R$)").props.value).toBe("400,00")

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Falha ao salvar planejamento")
		})
		expect(onOpenChange).not.toHaveBeenCalledWith(false)
	})

	it("disables submit button while mutation is pending", async () => {
		mockIsPending = true
		await render(<PlanningFormModal open planning={null} onOpenChange={jest.fn()} />)

		expect(screen.getByRole("button", { name: "Salvar" }).props.accessibilityState?.disabled).toBe(true)
	})
})
