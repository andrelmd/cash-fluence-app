import { type CategoryExpenseSummary } from "@cash-fluence/core"
import { act, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { CategoryExpenseCard } from "./category-expense-card.component"

dayjs.locale("pt-br")

const makeItem = (overrides: Partial<CategoryExpenseSummary>): CategoryExpenseSummary => ({
	categoryId: 1,
	name: "Alimentação",
	color: "amber",
	planned: 200,
	plannedSource: "planning",
	projected: 150,
	realized: 100,
	percentage: 75,
	remaining: 50,
	exceededAmount: 0,
	...overrides,
})

describe("CategoryExpenseCard", () => {
	afterEach(() => {
		jest.useRealTimers()
	})

	it("filters out categories without activity or limit", async () => {
		await render(
			<CategoryExpenseCard
				date={dayjs("2026-01-15").locale("pt-br")}
				data={[
					makeItem({ categoryId: 1, name: "Alimentação" }),
					makeItem({
						categoryId: 2,
						name: "Inativa",
						planned: null,
						plannedSource: null,
						projected: 0,
						realized: 0,
						percentage: null,
						remaining: null,
					}),
				]}
			/>
		)

		expect(screen.getByText("Gastos por categoria")).toBeTruthy()
		expect(screen.getByText("Alimentação")).toBeTruthy()
		expect(screen.queryByText("Inativa")).toBeNull()
	})

	it("shows empty state when no visible categories exist", async () => {
		await render(
			<CategoryExpenseCard
				date={dayjs("2026-01-15").locale("pt-br")}
				data={[
					makeItem({
						categoryId: 2,
						name: "Sem movimento",
						planned: null,
						plannedSource: null,
						projected: 0,
						realized: 0,
						percentage: null,
						remaining: null,
					}),
				]}
			/>
		)

		expect(screen.getByText("Nenhuma despesa ou limite neste mês.")).toBeTruthy()
	})

	it("shows delayed skeleton when loading exceeds threshold", async () => {
		jest.useFakeTimers()

		await render(<CategoryExpenseCard date={dayjs("2026-01-15").locale("pt-br")} data={[]} isLoading />)

		expect(screen.getByText("Gastos por categoria")).toBeTruthy()

		await act(async () => {
			jest.advanceTimersByTime(350)
		})

		expect(screen.getByTestId("category-expense-card-skeleton")).toBeTruthy()
	})
})
