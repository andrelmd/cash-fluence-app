import { type CategoryExpenseSummary } from "@cash-fluence/core"
import { render, screen } from "@testing-library/react-native"
import { CategoryExpenseRow } from "./category-expense-row.component"

const createSummary = (overrides: Partial<CategoryExpenseSummary> = {}): CategoryExpenseSummary => ({
	categoryId: 1,
	name: "Alimentação",
	color: "amber",
	planned: 500,
	plannedSource: "planning",
	projected: 250,
	realized: 150,
	percentage: 50,
	remaining: 250,
	exceededAmount: 0,
	...overrides,
})

describe("CategoryExpenseRow", () => {
	it("renders planned budget from planning and utilization percentage", async () => {
		await render(<CategoryExpenseRow item={createSummary()} />)

		expect(screen.getByText("Alimentação")).toBeTruthy()
		expect(screen.getByText(/250,00/)).toBeTruthy()
		expect(screen.getByText(/Planejado no mês:.*500,00/)).toBeTruthy()
		expect(screen.getByText("50% utilizado")).toBeTruthy()
		expect(screen.getByText(/Pago:.*150,00/)).toBeTruthy()
		expect(screen.getByLabelText("Alimentação: 50% do limite")).toBeTruthy()
	})

	it("renders category limit label and exceeded amount when over 100%", async () => {
		await render(
			<CategoryExpenseRow
				item={createSummary({
					planned: 200,
					plannedSource: "limit",
					projected: 240,
					percentage: 120,
					remaining: -40,
					exceededAmount: 40,
				})}
			/>
		)

		expect(screen.getByText(/Limite da categoria:.*200,00/)).toBeTruthy()
		expect(screen.getByText(/Excedeu.*40,00/)).toBeTruthy()
	})

	it("renders Sem limite badge and omits progress bar when planned is null", async () => {
		await render(
			<CategoryExpenseRow
				item={createSummary({
					name: "Lazer",
					planned: null,
					plannedSource: null,
					projected: 90,
					realized: 45,
					percentage: null,
					remaining: null,
				})}
			/>
		)

		expect(screen.getByText("Sem limite")).toBeTruthy()
		expect(screen.queryByLabelText(/do limite/)).toBeNull()
	})
})
