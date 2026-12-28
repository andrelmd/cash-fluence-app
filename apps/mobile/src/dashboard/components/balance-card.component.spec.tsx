import { type BalanceValues } from "@cash-fluence/core"
import { act, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { BalanceCard } from "./balance-card.component"

dayjs.locale("pt-br")

const makeValues = (paid: number, projected: number): BalanceValues => ({ paid, projected })

describe("BalanceCard", () => {
	afterEach(() => {
		jest.useRealTimers()
	})

	it("renders title, period subtitle, paid amount and projected amount", async () => {
		await render(
			<BalanceCard
				title="Entradas"
				tone="income"
				date={dayjs("2026-01-15").locale("pt-br")}
				values={makeValues(1000, 1200)}
			/>
		)

		expect(screen.getByText("Entradas")).toBeTruthy()
		expect(screen.getByText(/janeiro 2026/)).toBeTruthy()
		expect(screen.getByText(/Vencimentos do mês/)).toBeTruthy()
		expect(screen.getByText("Pago")).toBeTruthy()
		expect(screen.getByText(/1\.000,00/)).toBeTruthy()
		expect(screen.getByText(/Previsto:.*1\.200,00/)).toBeTruthy()
	})

	it("applies destructive color when balance tone is negative", async () => {
		await render(
			<BalanceCard
				title="Saldo do mês"
				tone="balance"
				date={dayjs("2026-01-15").locale("pt-br")}
				values={makeValues(-150, -100)}
			/>
		)

		const paidText = screen.getByText(/-R\$\s*150,00/)
		expect(paidText.props.className).toContain("text-destructive")
	})

	it("shows delayed skeleton when loading exceeds threshold", async () => {
		jest.useFakeTimers()

		await render(
			<BalanceCard
				title="Saídas"
				tone="expense"
				date={dayjs("2026-01-15").locale("pt-br")}
				values={makeValues(0, 0)}
				isLoading
			/>
		)

		expect(screen.getByText("Saídas")).toBeTruthy()

		await act(async () => {
			jest.advanceTimersByTime(350)
		})

		expect(screen.queryByText("Saídas")).toBeNull()
		expect(screen.getByTestId("balance-card-skeleton")).toBeTruthy()
	})
})
