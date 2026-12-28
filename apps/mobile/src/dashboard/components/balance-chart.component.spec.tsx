import { type DailyBalancePoint } from "@cash-fluence/core"
import { act, fireEvent, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { ThemeProvider } from "../../contexts/theme.context"
import { BalanceChart } from "./balance-chart.component"

dayjs.locale("pt-br")

const capturedLineChartProps: Record<string, unknown>[] = []

jest.mock("react-native-gifted-charts", () => {
	const mockReact = jest.requireActual("react") as typeof import("react")
	const { View: mockView } = jest.requireActual("react-native") as typeof import("react-native")

	return {
		LineChart: (props: Record<string, unknown>) => {
			capturedLineChartProps.push(props)
			const data = (props.data as unknown[] | undefined) ?? []
			const data2 = (props.data2 as unknown[] | undefined) ?? []
			const pointerConfig = props.pointerConfig as
				| { pointerLabelComponent?: (items: unknown[]) => import("react").ReactNode }
				| undefined
			const sampleItems = [data[0], data2[0]].filter(Boolean)

			return mockReact.createElement(
				mockView,
				{
					testID: "gifted-line-chart",
					accessibilityLabel: `line-chart-${data.length}-${data2.length}`,
				},
				pointerConfig?.pointerLabelComponent && sampleItems.length > 0
					? pointerConfig.pointerLabelComponent(sampleItems)
					: null
			)
		},
	}
})

const balanceSeries: DailyBalancePoint[] = [
	{ date: "01/01", day: 1, realized: 500, projected: 500 },
	{ date: "02/01", day: 2, realized: 800, projected: 950 },
]

const resultSeries: DailyBalancePoint[] = [
	{ date: "01/01", day: 1, realized: 100, projected: -200 },
	{ date: "02/01", day: 2, realized: -150, projected: -300 },
]

const renderBalanceChart = async (props: Partial<Parameters<typeof BalanceChart>[0]> = {}) => {
	const rendered = await render(
		<ThemeProvider>
			<BalanceChart
				date={dayjs("2026-01-15").locale("pt-br")}
				balanceSeries={balanceSeries}
				resultSeries={resultSeries}
				openingBalance={500}
				{...props}
			/>
		</ThemeProvider>
	)
	return rendered
}

describe("BalanceChart", () => {
	beforeEach(() => {
		capturedLineChartProps.length = 0
	})

	afterEach(() => {
		jest.useRealTimers()
	})

	it("renders balance mode by default with chart configuration, tooltip and legend", async () => {
		await renderBalanceChart()

		expect(screen.getAllByText("Saldo em conta").length).toBeGreaterThanOrEqual(2)
		expect(screen.getByText(/Saldo inicial de R\$\s*500,00 mais os pagamentos do mês/)).toBeTruthy()
		expect(screen.getByTestId("gifted-line-chart")).toBeTruthy()
		expect(screen.getByText("Dia 01/01")).toBeTruthy()
		expect(screen.getAllByText(/Saldo pago/).length).toBeGreaterThanOrEqual(2)
		expect(screen.getAllByText(/Saldo projetado/).length).toBeGreaterThanOrEqual(2)

		const latestProps = capturedLineChartProps[capturedLineChartProps.length - 1]
		expect(latestProps.areaChart1).toBe(true)
		expect(latestProps.areaChart).toBeUndefined()
		expect(latestProps.strokeDashArray2).toEqual([6, 4])
		expect(latestProps.startOpacity2).toBe(0)
		expect(latestProps.endOpacity2).toBe(0)
		expect(latestProps.yAxisLabelWidth).toBe(72)
		expect(typeof latestProps.formatYLabel).toBe("function")
		expect((latestProps.formatYLabel as (label: string) => string)("1500")).toContain("1,5")
		expect((latestProps.formatYLabel as (label: string) => string)("invalid")).toBe("invalid")
		expect(latestProps.mostNegativeValue).toBeUndefined()
	})

	it("switches to result mode and applies negative Y-axis bounds when series has negative values", async () => {
		await renderBalanceChart()

		await fireEvent.press(screen.getByRole("radio", { name: "Resultado do mês" }))

		expect(
			screen.getByText(
				/Soma acumulada de entradas e saídas com vencimento no mês\. Pago considera os lançamentos já quitados; previsto inclui todos\./
			)
		).toBeTruthy()
		expect(screen.getAllByText(/Resultado pago/).length).toBeGreaterThanOrEqual(2)
		expect(screen.getAllByText(/Resultado previsto/).length).toBeGreaterThanOrEqual(2)

		const latestProps = capturedLineChartProps[capturedLineChartProps.length - 1]
		expect(latestProps.mostNegativeValue).toBe(-300)
		expect(latestProps.noOfSectionsBelowXAxis).toBeGreaterThanOrEqual(1)
		expect(latestProps.xAxisLabelsAtBottom).toBe(true)
	})

	it("shows empty state message when active series is empty", async () => {
		await renderBalanceChart({ balanceSeries: [], resultSeries: [] })

		expect(screen.getByText("Nenhum lançamento neste mês.")).toBeTruthy()
		expect(screen.queryByTestId("gifted-line-chart")).toBeNull()
	})

	it("shows delayed skeleton when loading exceeds threshold", async () => {
		jest.useFakeTimers()

		await renderBalanceChart({ isLoading: true })
		expect(screen.getAllByText("Saldo em conta").length).toBeGreaterThanOrEqual(2)

		await act(async () => {
			jest.advanceTimersByTime(350)
		})

		expect(screen.getByTestId("balance-chart-skeleton")).toBeTruthy()
	})

	it("renders single-point all-negative series with areaChart1 and negative bounds", async () => {
		const singleNegative: DailyBalancePoint[] = [{ date: "01/04", day: 1, realized: -150, projected: -420.5 }]
		await renderBalanceChart({ balanceSeries: singleNegative, resultSeries: singleNegative })

		const latestProps = capturedLineChartProps[capturedLineChartProps.length - 1]
		expect(latestProps.areaChart1).toBe(true)
		expect(latestProps.areaChart).toBeUndefined()
		expect(latestProps.mostNegativeValue).toBe(-420.5)
		expect(latestProps.noOfSectionsBelowXAxis).toBe(4)
		expect(latestProps.negativeStepValue).toBeCloseTo(105.125, 3)
		expect((latestProps.formatYLabel as (label: string) => string)("-420.5")).toContain("420,5")
		expect((latestProps.formatYLabel as (label: string) => string)("Infinity")).toBe("Infinity")
		expect((latestProps.formatYLabel as (label: string) => string)("  ")).toBe("  ")
	})
})
