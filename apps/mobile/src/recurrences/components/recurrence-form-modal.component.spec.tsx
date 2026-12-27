import { Category, Recurrence, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import { toast } from "sonner-native"
import { RecurrenceFormModal } from "./recurrence-form-modal.component"

jest.setTimeout(15000)

const mockUpdateRecurrenceAsync = jest.fn()
const mockCreateTransactionAsync = jest.fn()
let mockIsUpdatingRecurrence = false
let mockIsCreatingTransaction = false

const mockCategories: Category[] = [
	new Category({ id: 1, name: "Moradia", color: "blue" }),
	new Category({ id: 2, name: "Assinaturas", color: "purple" }),
]

jest.mock("@cash-fluence/core/react", () => ({
	useFetchCategories: () => ({ data: mockCategories }),
	useUpdateRecurrence: () => ({
		mutateAsync: mockUpdateRecurrenceAsync,
		isPending: mockIsUpdatingRecurrence,
	}),
	useUpdateTransaction: () => ({
		mutateAsync: mockCreateTransactionAsync,
		isPending: mockIsCreatingTransaction,
	}),
}))

describe("RecurrenceFormModal", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockIsUpdatingRecurrence = false
		mockIsCreatingTransaction = false
		mockUpdateRecurrenceAsync.mockResolvedValue(undefined)
		mockCreateTransactionAsync.mockResolvedValue(undefined)
	})

	it("resets form inputs and createTransaction switch to false when reopened", async () => {
		const onOpenChange = jest.fn()
		const { rerender } = await render(<RecurrenceFormModal open recurrence={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Academia")
		await fireEvent(screen.getByRole("switch", { name: "Gerar transação agora" }), "valueChange", true)
		expect(screen.getByRole("switch", { name: "Gerar transação agora" }).props.value).toBe(true)

		await rerender(<RecurrenceFormModal open={false} recurrence={null} onOpenChange={onOpenChange} />)
		await rerender(<RecurrenceFormModal open recurrence={null} onOpenChange={onOpenChange} />)

		expect(screen.getByLabelText("Descrição").props.value).toBe("")
		expect(screen.getByRole("switch", { name: "Gerar transação agora" }).props.value).toBe(false)
	})

	it("clamps day to daysInMonth when changing month and composes dueDate without month overflow", async () => {
		const onOpenChange = jest.fn()
		await render(<RecurrenceFormModal open recurrence={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Aluguel")
		await fireEvent.changeText(screen.getByLabelText("Valor (R$)"), "200000")

		// Pick January (31 days) and day 31
		await fireEvent.press(screen.getByRole("button", { name: "Mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "janeiro" }))
		await fireEvent.press(screen.getByRole("button", { name: "Dia" }))
		await fireEvent.press(screen.getByRole("button", { name: "31" }))

		// Change month to February -> day must clamp to 28 (or 29 in leap year)
		const febMaxDays = dayjs().date(1).month(1).daysInMonth()
		await fireEvent.press(screen.getByRole("button", { name: "Mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "fevereiro" }))

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateRecurrenceAsync).toHaveBeenCalledTimes(1)
		})

		const savedRecurrence = mockUpdateRecurrenceAsync.mock.calls[0][0] as Recurrence
		expect(savedRecurrence.dueDate.month()).toBe(1)
		expect(savedRecurrence.dueDate.date()).toBe(febMaxDays)
	})

	it("creates an immediate transaction when 'Gerar transação agora' is enabled during creation", async () => {
		const onOpenChange = jest.fn()
		await render(<RecurrenceFormModal open recurrence={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Internet")
		await fireEvent.changeText(screen.getByLabelText("Valor (R$)"), "12000")
		await fireEvent(screen.getByRole("switch", { name: "Gerar transação agora" }), "valueChange", true)
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockCreateTransactionAsync).toHaveBeenCalledTimes(1)
			expect(mockUpdateRecurrenceAsync).toHaveBeenCalledTimes(1)
		})

		expect(mockCreateTransactionAsync.mock.calls[0][0].saveInInstallments).toBe(false)
		expect(mockCreateTransactionAsync.mock.calls[0][0].transaction.description).toBe("Internet")
		expect(onOpenChange).toHaveBeenCalledWith(false)
		expect(toast.success).toHaveBeenCalledWith("Recorrência salva com sucesso")
	})

	it("hides and ignores 'Gerar transação agora' when editing an existing recurrence", async () => {
		const existing = new Recurrence({
			id: 7,
			description: "Plano Saúde",
			amount: 450,
			type: TransactionType.EXPENSE,
			dueDate: dayjs("2026-04-10"),
		})

		await render(<RecurrenceFormModal open recurrence={existing} onOpenChange={jest.fn()} />)

		expect(screen.getByText("Editar recorrência")).toBeTruthy()
		expect(screen.queryByRole("switch", { name: "Gerar transação agora" })).toBeNull()

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateRecurrenceAsync).toHaveBeenCalledTimes(1)
		})
		expect(mockCreateTransactionAsync).not.toHaveBeenCalled()
	})

	afterEach(() => {
		jest.useRealTimers()
	})

	it("shows error toast on failure and disables submit while pending", async () => {
		mockUpdateRecurrenceAsync.mockRejectedValueOnce(new Error("Erro ao salvar recorrência"))
		const onOpenChange = jest.fn()
		const { rerender } = await render(<RecurrenceFormModal open recurrence={null} onOpenChange={onOpenChange} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Energia")
		await fireEvent.changeText(screen.getByLabelText("Valor (R$)"), "18000")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(toast.error).toHaveBeenCalledWith("Erro ao salvar recorrência")
		})
		expect(onOpenChange).not.toHaveBeenCalledWith(false)

		mockIsUpdatingRecurrence = true
		await rerender(<RecurrenceFormModal open recurrence={null} onOpenChange={onOpenChange} />)
		expect(screen.getByRole("button", { name: "Salvar" }).props.accessibilityState?.disabled).toBe(true)
	})

	it("clamps day 31 to Feb 28 and Apr 30 without date overflow when system date is Jan 31", async () => {
		jest.useFakeTimers().setSystemTime(new Date(2026, 0, 31, 12, 0, 0))
		await render(<RecurrenceFormModal open recurrence={null} onOpenChange={jest.fn()} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Condomínio")
		await fireEvent.changeText(screen.getByLabelText("Valor (R$)"), "50000")

		// Switch from Jan 31 to April -> clamps to day 30
		await fireEvent.press(screen.getByRole("button", { name: "Mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "abril" }))

		// Switch to February -> clamps to day 28
		await fireEvent.press(screen.getByRole("button", { name: "Mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "fevereiro" }))

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateRecurrenceAsync).toHaveBeenCalledTimes(1)
		})

		const savedRecurrence = mockUpdateRecurrenceAsync.mock.calls[0][0] as Recurrence
		expect(savedRecurrence.dueDate.month()).toBe(1)
		expect(savedRecurrence.dueDate.date()).toBe(28)
	})

	it("handles Feb 28 system date selecting Jan 31 and clamping to Apr 30 without overflow", async () => {
		jest.useFakeTimers().setSystemTime(new Date(2026, 1, 28, 12, 0, 0))
		await render(<RecurrenceFormModal open recurrence={null} onOpenChange={jest.fn()} />)

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Seguro")
		await fireEvent.changeText(screen.getByLabelText("Valor (R$)"), "35000")

		await fireEvent.press(screen.getByRole("button", { name: "Mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "janeiro" }))
		await fireEvent.press(screen.getByRole("button", { name: "Dia" }))
		await fireEvent.press(screen.getByRole("button", { name: "31" }))

		await fireEvent.press(screen.getByRole("button", { name: "Mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "abril" }))

		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(mockUpdateRecurrenceAsync).toHaveBeenCalledTimes(1)
		})

		const savedRecurrence = mockUpdateRecurrenceAsync.mock.calls[0][0] as Recurrence
		expect(savedRecurrence.dueDate.month()).toBe(3)
		expect(savedRecurrence.dueDate.date()).toBe(30)
	})
})
