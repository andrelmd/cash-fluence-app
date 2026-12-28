import { Category } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import { toast } from "sonner-native"
import { CategoryFormModal } from "./category-form-modal.component"

jest.setTimeout(15000)

const mockUpdateAsync = jest.fn()
let mockIsPending = false

jest.mock("@cash-fluence/core/react", () => ({
	useUpdateCategory: () => ({
		mutateAsync: mockUpdateAsync,
		isPending: mockIsPending,
	}),
}))

describe("CategoryFormModal", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsPending = false
		mockUpdateAsync.mockResolvedValue(undefined)
	})

	it("resets form inputs whenever open transitions to true", async () => {
		const onOpenChange = jest.fn()
		const { rerender } = await render(<CategoryFormModal open category={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Nome"), "Temporária")
		await fireEvent.changeText(screen.getByLabelText("Limite mensal (R$)"), "25000")

		await rerender(<CategoryFormModal open={false} category={null} onOpenChange={onOpenChange} />)
		await rerender(<CategoryFormModal open category={null} onOpenChange={onOpenChange} />)

		expect(screen.getByLabelText("Nome").props.value).toBe("")
		expect(screen.getByLabelText("Limite mensal (R$)").props.value).toBe("")
	})

	it("validates required name, color, and non-empty limit >= R$ 1,00", async () => {
		await render(<CategoryFormModal open category={null} onOpenChange={jest.fn()} />)

		await fireEvent.changeText(screen.getByLabelText("Limite mensal (R$)"), "50")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(screen.getByText("Nome inválido")).toBeTruthy()
			expect(screen.getByText("Valor inválido")).toBeTruthy()
			expect(screen.getByText("Selecione uma cor válida")).toBeTruthy()
		})
		expect(mockUpdateAsync).not.toHaveBeenCalled()
	})

	it("creates a new category with selected color and limit", async () => {
		const onOpenChange = jest.fn()
		await render(<CategoryFormModal open category={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Nome"), "Mercado")
		await fireEvent.changeText(screen.getByLabelText("Limite mensal (R$)"), "80000")
		await fireEvent.press(screen.getByRole("button", { name: "Cor emerald" }))
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateAsync).toHaveBeenCalledTimes(1)
		})

		const submitted = mockUpdateAsync.mock.calls[0][0] as Category
		expect(submitted).toBeInstanceOf(Category)
		expect(submitted.name).toBe("Mercado")
		expect(submitted.color).toBe("emerald")
		expect(submitted.monthlyLimit).toBe(800)
		expect(onOpenChange).toHaveBeenCalledWith(false)
		expect(toast.success).toHaveBeenCalledWith("Categoria salva com sucesso")
	})

	it("sends monthlyLimit: null (not undefined) when clearing limit on edit", async () => {
		const existing = new Category({ id: 9, name: "Lazer", color: "purple", monthlyLimit: 300 })
		const onOpenChange = jest.fn()

		await render(<CategoryFormModal open category={existing} onOpenChange={onOpenChange} />)

		expect(screen.getByText("Editar categoria")).toBeTruthy()
		await fireEvent.changeText(screen.getByLabelText("Limite mensal (R$)"), "")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateAsync).toHaveBeenCalledTimes(1)
		})

		const submitted = mockUpdateAsync.mock.calls[0][0] as Category
		expect(submitted.id).toBe(9)
		expect(submitted.monthlyLimit).toBeNull()
	})

	it("shows error toast on save failure and disables submit when pending", async () => {
		mockUpdateAsync.mockRejectedValueOnce(new Error("Erro ao salvar categoria"))
		const onOpenChange = jest.fn()
		const { rerender } = await render(<CategoryFormModal open category={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Nome"), "Viagem")
		await fireEvent.press(screen.getByRole("button", { name: "Cor sky" }))
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Erro ao salvar categoria")
		})
		expect(onOpenChange).not.toHaveBeenCalledWith(false)

		mockIsPending = true
		await rerender(<CategoryFormModal open category={null} onOpenChange={onOpenChange} />)
		expect(screen.getByRole("button", { name: "Salvar" }).props.accessibilityState?.disabled).toBe(true)
	})
})
