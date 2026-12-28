import { type CoreServices, formatCurrency } from "@cash-fluence/core"
import { CoreServicesProvider, PeriodFilterProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { type ComponentType, type ReactElement, useState } from "react"
import { Text } from "react-native"
import CategoriesScreen from "../app/(tabs)/categories"
import DashboardScreen from "../app/(tabs)/index"
import PlanningsScreen from "../app/(tabs)/plannings"
import RecurrencesScreen from "../app/(tabs)/recurrences"
import TransactionsScreen from "../app/(tabs)/transactions"
import SettingsScreen from "../app/settings"
import { ConfirmDialog } from "./components/ui/confirm-dialog.component"
import { CurrencyField } from "./components/ui/currency-field.component"
import { DatePickerField } from "./components/ui/date-picker-field.component"
import { ThemeProvider } from "./contexts/theme.context"
import { TransactionModalProvider } from "./contexts/transaction-modal.context"

dayjs.locale("pt-br")
jest.setTimeout(20000)

const createStubCoreServices = (): CoreServices =>
	({
		categoryService: {
			getAll: jest.fn(async () => []),
		},
		transactionsService: {
			getMany: jest.fn(async () => []),
			getTransactionsByDueDate: jest.fn(async () => []),
			getTransactionsByPaymentDate: jest.fn(async () => []),
			getTransactionsByDueDateOrCreationDate: jest.fn(async () => []),
			getTransactionByCreationDate: jest.fn(async () => []),
			getUnpaidTransactionsUntil: jest.fn(async () => []),
			getPaidBalanceBefore: jest.fn(async () => 0),
			getFirstYear: jest.fn(async () => 2026),
			getLastYear: jest.fn(async () => 2026),
		},
		planningsService: {
			getByDate: jest.fn(async () => []),
		},
		recurrencesService: {
			getMany: jest.fn(async () => []),
		},
		backupService: {
			exportJson: jest.fn(async () => '{"format":"cash-fluence-backup","version":1}'),
			importJson: jest.fn(),
		},
	}) as unknown as CoreServices

const activeQueryClients: QueryClient[] = []

const renderWithProviders = async (ui: ReactElement, services = createStubCoreServices()) => {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false, gcTime: 0 },
			mutations: { gcTime: 0 },
		},
	})
	activeQueryClients.push(queryClient)

	const utils = await render(
		<ThemeProvider>
			<CoreServicesProvider services={services}>
				<QueryClientProvider client={queryClient}>
					<PeriodFilterProvider>
						<TransactionModalProvider>{ui}</TransactionModalProvider>
					</PeriodFilterProvider>
				</QueryClientProvider>
			</CoreServicesProvider>
		</ThemeProvider>
	)

	await waitFor(() => {
		expect(queryClient.isFetching()).toBe(0)
	})

	return utils
}

interface ScreenSmokeCase {
	name: string
	Screen: ComponentType
	expectedTexts: string[]
}

const SCREEN_CASES: ScreenSmokeCase[] = [
	{
		name: "DashboardScreen",
		Screen: DashboardScreen,
		expectedTexts: ["Entradas", "Saídas", "Saldo do mês"],
	},
	{
		name: "TransactionsScreen",
		Screen: TransactionsScreen,
		expectedTexts: ["Saldo inicial do mês", "Nenhuma transação encontrada"],
	},
	{
		name: "CategoriesScreen",
		Screen: CategoriesScreen,
		expectedTexts: ["Nova categoria", "Nenhuma categoria encontrada"],
	},
	{
		name: "PlanningsScreen",
		Screen: PlanningsScreen,
		expectedTexts: ["Novo planejamento", "Nenhum planejamento encontrado"],
	},
	{
		name: "RecurrencesScreen",
		Screen: RecurrencesScreen,
		expectedTexts: ["Nova recorrência", "Nenhuma recorrência encontrada"],
	},
	{
		name: "SettingsScreen",
		Screen: SettingsScreen,
		expectedTexts: ["Aparência", "Backup em JSON", "Versão do aplicativo"],
	},
]

describe("Mobile screens and shared UI primitives smoke test", () => {
	afterEach(() => {
		for (const client of activeQueryClients) {
			client.clear()
		}
		activeQueryClients.length = 0
	})

	it.each(SCREEN_CASES)("renders $name inside required providers", async ({ Screen, expectedTexts }) => {
		await renderWithProviders(<Screen />)

		for (const text of expectedTexts) {
			expect(await screen.findByText(text)).toBeTruthy()
		}
	})

	it("formats core currency values and applies currencyMask and ConfirmDialog loading state", async () => {
		const onConfirm = jest.fn()
		const CurrencyHarness = () => {
			const [amount, setAmount] = useState("")
			return <CurrencyField label="Valor" value={amount} onChangeText={setAmount} />
		}

		await render(<Text>{formatCurrency(123.45)}</Text>)
		expect(screen.getByText(/123,45/)).toBeTruthy()

		await render(<CurrencyHarness />)
		const input = screen.getByLabelText("Valor")
		await fireEvent.changeText(input, "12345")
		expect(input.props.value).toBe("123,45")

		await render(
			<ConfirmDialog open onOpenChange={jest.fn()} title="Confirmar ação?" isLoading onConfirm={onConfirm} />
		)

		const confirmButton = screen.getByRole("button", { name: "Confirmar" })
		expect(confirmButton.props.accessibilityState?.disabled).toBe(true)
		await fireEvent.press(confirmButton)
		expect(onConfirm).not.toHaveBeenCalled()
	})

	it("opens DatePickerField native mock and updates selected date", async () => {
		const onDateChange = jest.fn()
		const initialDate = new Date("2026-04-15T12:00:00.000Z")

		await render(<DatePickerField label="Vencimento" value={initialDate} onChange={onDateChange} />)
		await fireEvent.press(screen.getByRole("button", { name: "Vencimento" }))
		await fireEvent.press(screen.getByTestId("mock-date-time-picker"))

		expect(onDateChange).toHaveBeenCalledWith(initialDate)
	})
})
