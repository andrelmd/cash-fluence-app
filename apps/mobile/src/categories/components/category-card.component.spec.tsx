import { Category } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import { toast } from "sonner-native"
import { CategoryCard } from "./category-card.component"

jest.setTimeout(15000)

const mockDeleteAsync = jest.fn()
let mockIsDeleting = false

jest.mock("@cash-fluence/core/react", () => ({
	useDeleteCategory: () => ({
		mutateAsync: mockDeleteAsync,
		isPending: mockIsDeleting,
	}),
}))

describe("CategoryCard", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsDeleting = false
		mockDeleteAsync.mockResolvedValue(undefined)
	})

	it("renders spent vs monthlyLimit progress bar and remaining label", async () => {
		const category = new Category({ id: 1, name: "Saúde", color: "red", monthlyLimit: 500 })

		await render(<CategoryCard category={category} spent={200} />)

		expect(screen.getByText("Saúde")).toBeTruthy()
		expect(screen.getByTestId("category-progress-bar").props.accessibilityValue).toEqual({
			min: 0,
			max: 100,
			now: 40,
		})
		expect(screen.getByText(/Gasto:\s*R\$\s*200,00\s*\/\s*Limite:\s*R\$\s*500,00/)).toBeTruthy()
		expect(screen.getByText(/Restam:\s*R\$\s*300,00/)).toBeTruthy()
	})

	it("renders exceeded label when spent exceeds monthlyLimit", async () => {
		const category = new Category({ id: 2, name: "Alimentação", color: "orange", monthlyLimit: 400 })

		await render(<CategoryCard category={category} spent={550} />)

		expect(screen.getByText(/Excedeu:\s*R\$\s*150,00/)).toBeTruthy()
	})

	it("shows 'Sem limite' badge when monthlyLimit is absent or null", async () => {
		const category = new Category({ id: 3, name: "Lazer", color: "blue", monthlyLimit: null })

		await render(<CategoryCard category={category} spent={45} />)

		expect(screen.getByText("Sem limite")).toBeTruthy()
		expect(screen.queryByTestId("category-progress-bar")).toBeNull()
	})

	it("calls onEdit when edit button is pressed", async () => {
		const onEdit = jest.fn()
		const category = new Category({ id: 4, name: "Transporte", color: "green", monthlyLimit: 200 })

		await render(<CategoryCard category={category} spent={50} onEdit={onEdit} />)

		await fireEvent.press(screen.getByRole("button", { name: "Editar Transporte" }))
		expect(onEdit).toHaveBeenCalledWith(category)
	})

	it("deletes category after ConfirmDialog confirmation", async () => {
		const category = new Category({ id: 5, name: "Educação", color: "indigo", monthlyLimit: null })

		await render(<CategoryCard category={category} spent={0} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Educação" }))
		expect(screen.getByText("Excluir categoria?")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(mockDeleteAsync).toHaveBeenCalledWith(category)
			expect(toast.success).toHaveBeenCalledWith("Categoria excluída com sucesso")
		})
	})

	it("shows Portuguese FK error toast when category is linked to plannings", async () => {
		mockDeleteAsync.mockRejectedValueOnce(new Error("SQLITE_CONSTRAINT_FOREIGNKEY: FOREIGN KEY constraint failed"))
		const category = new Category({ id: 6, name: "Moradia", color: "teal", monthlyLimit: 1000 })

		await render(<CategoryCard category={category} spent={800} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Moradia" }))
		await fireEvent.press(screen.getByRole("button", { name: "Excluir" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Não é possível excluir uma categoria vinculada a planejamentos.")
		})
	})

	it("disables delete confirmation button while deletion is pending", async () => {
		const category = new Category({ id: 7, name: "Pets", color: "pink", monthlyLimit: null })
		const { rerender } = await render(<CategoryCard category={category} spent={0} />)

		await fireEvent.press(screen.getByRole("button", { name: "Excluir Pets" }))
		mockIsDeleting = true
		await rerender(<CategoryCard category={category} spent={1} />)

		expect(screen.getByRole("button", { name: "Excluir" }).props.accessibilityState?.disabled).toBe(true)
	})
})
