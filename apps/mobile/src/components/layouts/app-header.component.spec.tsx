import { type CoreServices } from "@cash-fluence/core"
import { CoreServicesProvider, PeriodFilterProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen } from "@testing-library/react-native"
import { AppHeader } from "./app-header.component"

const mockPush = jest.fn()

jest.mock("expo-router", () => ({
	useRouter: () => ({
		push: mockPush,
	}),
}))

const mockCoreServices = {
	transactionsService: {
		getFirstYear: jest.fn(async () => 2025),
		getLastYear: jest.fn(async () => 2026),
	},
} as unknown as CoreServices

const renderAppHeader = (props: { title: string; showDateFilter?: boolean }) => {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
	})

	return render(
		<CoreServicesProvider services={mockCoreServices}>
			<QueryClientProvider client={queryClient}>
				<PeriodFilterProvider>
					<AppHeader {...props} />
				</PeriodFilterProvider>
			</QueryClientProvider>
		</CoreServicesProvider>
	)
}

describe("AppHeader", () => {
	beforeEach(() => {
		mockPush.mockReset()
	})

	it("renders the title, DateFilter on period-scoped tabs, and navigates to /settings when gear is pressed", async () => {
		await renderAppHeader({ title: "Dashboard", showDateFilter: true })

		expect(screen.getByText("Dashboard")).toBeTruthy()
		expect(screen.getByRole("button", { name: "Mês anterior" })).toBeTruthy()
		expect(screen.getByRole("button", { name: "Próximo mês" })).toBeTruthy()

		const settingsButton = screen.getByRole("button", { name: "Configurações" })
		await fireEvent.press(settingsButton)

		expect(mockPush).toHaveBeenCalledWith("/settings")
	})

	it("hides DateFilter when showDateFilter is false", async () => {
		await renderAppHeader({ title: "Recorrências", showDateFilter: false })

		expect(screen.getByText("Recorrências")).toBeTruthy()
		expect(screen.queryByRole("button", { name: "Mês anterior" })).toBeNull()
		expect(screen.getByRole("button", { name: "Configurações" })).toBeTruthy()
	})
})
