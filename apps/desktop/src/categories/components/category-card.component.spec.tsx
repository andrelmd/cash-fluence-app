import { Category } from "@cash-fluence/core"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CategoryCard } from "./category-card.component"

vi.mock("@cash-fluence/core/react", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@cash-fluence/core/react")>()
	return {
		...actual,
		useDashboardData: vi.fn(() => {
			throw new Error("CategoryCard must not call useDashboardData")
		}),
		useDeleteCategory: () => ({ mutateAsync: vi.fn() }),
	}
})

vi.mock("../../dashboard/components/category-progress-chart.component", () => ({
	CategoryProgressChart: ({ spent, limit }: { spent: number; limit: number }) => (
		<div data-testid="progress-chart">{`${spent}/${limit}`}</div>
	),
}))

describe("CategoryCard", () => {
	it("renders the spent prop in the progress chart when there is a monthly limit", () => {
		const category = new Category({ id: 1, name: "Saúde", color: "red", monthlyLimit: 100 })

		render(<CategoryCard category={category} spent={42.5} />)

		expect(screen.getByText("Saúde")).toBeInTheDocument()
		expect(screen.getByTestId("progress-chart")).toHaveTextContent("42.5/100")
	})

	it("shows no limit badge and no chart when monthlyLimit is absent", () => {
		const category = new Category({ id: 2, name: "Lazer", color: "blue" })

		render(<CategoryCard category={category} spent={10} />)

		expect(screen.getByText("Sem limite")).toBeInTheDocument()
		expect(screen.queryByTestId("progress-chart")).not.toBeInTheDocument()
	})
})
