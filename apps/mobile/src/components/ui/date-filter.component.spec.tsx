import { type CoreServices } from "@cash-fluence/core"
import { CoreServicesProvider, PeriodFilterProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { DateFilter } from "./date-filter.component"

dayjs.locale("pt-br")

const mockGetFirstYear = jest.fn<Promise<number | null>, []>()
const mockGetLastYear = jest.fn<Promise<number | null>, []>()

const mockCoreServices = {
	transactionsService: {
		getFirstYear: mockGetFirstYear,
		getLastYear: mockGetLastYear,
	},
} as unknown as CoreServices

const renderDateFilter = async () => {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
	})

	return render(
		<CoreServicesProvider services={mockCoreServices}>
			<QueryClientProvider client={queryClient}>
				<PeriodFilterProvider>
					<DateFilter />
				</PeriodFilterProvider>
			</QueryClientProvider>
		</CoreServicesProvider>
	)
}

describe("DateFilter", () => {
	beforeEach(() => {
		mockGetFirstYear.mockReset().mockResolvedValue(2024)
		mockGetLastYear.mockReset().mockResolvedValue(2026)
	})

	it("displays the current month and year and navigates previous/next months", async () => {
		const now = dayjs().locale("pt-br")
		const currentMonthLabel = now.format("MMMM")
		const prevMonthLabel = now.subtract(1, "month").format("MMMM")

		await renderDateFilter()

		expect(screen.getByText(currentMonthLabel)).toBeTruthy()
		expect(screen.getByText(String(now.year()))).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Mês anterior" }))
		expect(screen.getByText(prevMonthLabel)).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Próximo mês" }))
		expect(screen.getByText(currentMonthLabel)).toBeTruthy()
	})

	it("allows selecting a month and a year from the transaction year range", async () => {
		await renderDateFilter()

		await waitFor(() => expect(mockGetFirstYear).toHaveBeenCalledTimes(1))
		expect(mockGetLastYear).toHaveBeenCalledTimes(1)

		await fireEvent.press(screen.getByRole("button", { name: "Selecionar mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "janeiro" }))
		expect(screen.getByText("janeiro")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Selecionar ano" }))
		await fireEvent.press(screen.getByRole("button", { name: "2024" }))
		expect(screen.getByText("2024")).toBeTruthy()
	})

	it("preserves the active year option when navigating across a year boundary with null firstYear", async () => {
		const now = dayjs().locale("pt-br")
		mockGetFirstYear.mockResolvedValue(null)
		mockGetLastYear.mockResolvedValue(now.year())

		await renderDateFilter()
		await waitFor(() => expect(mockGetFirstYear).toHaveBeenCalledTimes(1))

		await fireEvent.press(screen.getByRole("button", { name: "Selecionar mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "janeiro" }))
		expect(screen.getByText("janeiro")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Mês anterior" }))

		expect(screen.getByText("dezembro")).toBeTruthy()
		expect(screen.getByText(String(now.year() - 1))).toBeTruthy()
		expect(screen.queryByText("Ano")).toBeNull()
	})
})
