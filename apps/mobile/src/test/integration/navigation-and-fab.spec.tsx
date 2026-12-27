import { Category, type CoreServices, Planning, Transaction, TransactionType } from "@cash-fluence/core"
import { CoreServicesProvider, PeriodFilterProvider } from "@cash-fluence/core/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { useState, type ReactNode } from "react"
import { Pressable, Text, View } from "react-native"
import { toast } from "sonner-native"
import { AppHeader } from "../../components/layouts/app-header.component"
import { QuickTransactionFab } from "../../components/layouts/quick-transaction-fab.component"
import { TransactionModalHost } from "../../components/layouts/transaction-modal-host.component"
import { ThemeProvider } from "../../contexts/theme.context"
import { TransactionModalProvider } from "../../contexts/transaction-modal.context"
import { DashboardPage } from "../../dashboard/pages/dashboard.page"
import { PlanningsPage } from "../../plannings/pages/plannings.page"
import { TransactionsPage } from "../../transactions/pages/transactions.page"

dayjs.locale("pt-br")
jest.setTimeout(30000)

const mockPush = jest.fn()

jest.mock("expo-router", () => ({
	useRouter: () => ({
		push: mockPush,
	}),
}))

interface StatefulServicesHarness {
	services: CoreServices
	transactions: Transaction[]
	saveTransactionSpy: jest.Mock
	getPlanningsByDateSpy: jest.Mock
}

const createStatefulCoreServices = (): StatefulServicesHarness => {
	const currentMonth = dayjs().startOf("month")
	const nextMonth = currentMonth.add(1, "month")
	const futureYearMonth = dayjs()
		.year(currentMonth.year() + 1)
		.month(0)
		.startOf("month")

	const categories: Category[] = [
		new Category({ id: 1, name: "Moradia", color: "blue", monthlyLimit: 2000 }),
		new Category({ id: 2, name: "Lazer", color: "amber", monthlyLimit: 800 }),
		new Category({ id: 3, name: "Salário", color: "emerald" }),
	]

	const transactions: Transaction[] = [
		new Transaction({
			id: 1,
			description: "Salário Atual",
			amount: 5000,
			type: TransactionType.INCOME,
			createDate: currentMonth.date(5),
			dueDate: currentMonth.date(5),
			paymentDate: currentMonth.date(5),
			categoryIds: [3],
		}),
		new Transaction({
			id: 2,
			description: "Aluguel Atual",
			amount: 1500,
			type: TransactionType.EXPENSE,
			createDate: currentMonth.date(10),
			dueDate: currentMonth.date(10),
			paymentDate: null,
			categoryIds: [1],
		}),
		new Transaction({
			id: 3,
			description: "Bônus Próximo Mês",
			amount: 2500,
			type: TransactionType.INCOME,
			createDate: nextMonth.date(12),
			dueDate: nextMonth.date(12),
			paymentDate: nextMonth.date(12),
			categoryIds: [3],
		}),
		new Transaction({
			id: 4,
			description: "Show Janeiro",
			amount: 300,
			type: TransactionType.EXPENSE,
			createDate: futureYearMonth.date(15),
			dueDate: futureYearMonth.date(15),
			paymentDate: null,
			categoryIds: [2],
		}),
	]

	const plannings: Planning[] = [
		new Planning({
			id: 1,
			categoryId: 1,
			amount: 1800,
			month: currentMonth.month(),
			year: currentMonth.year(),
		}),
		new Planning({
			id: 2,
			categoryId: 2,
			amount: 600,
			month: nextMonth.month(),
			year: nextMonth.year(),
		}),
		new Planning({
			id: 3,
			categoryId: 2,
			amount: 900,
			month: 0,
			year: futureYearMonth.year(),
		}),
	]

	let nextTransactionId = 100

	const inRange = (value: dayjs.Dayjs, startDate: dayjs.Dayjs, endDate: dayjs.Dayjs) =>
		!value.isBefore(startDate.startOf("day")) && !value.isAfter(endDate.endOf("day"))

	const saveTransactionSpy = jest.fn(async (transaction: Transaction) => {
		const saved = new Transaction({
			...transaction,
			id: nextTransactionId++,
		})
		transactions.push(saved)
		return saved
	})

	const getPlanningsByDateSpy = jest.fn(async (month: number, year: number) =>
		plannings.filter((planning) => planning.month === month && planning.year === year)
	)

	const services = {
		categoryService: {
			getAll: jest.fn(async () => categories),
		},
		transactionsService: {
			getAll: jest.fn(async () => [...transactions]),
			getMany: jest.fn(async () => [...transactions]),
			getTransactionsByDueDate: jest.fn(async (startDate: dayjs.Dayjs, endDate: dayjs.Dayjs) =>
				transactions.filter((tx) => inRange(tx.dueDate, startDate, endDate))
			),
			getTransactionsByPaymentDate: jest.fn(async (startDate: dayjs.Dayjs, endDate: dayjs.Dayjs) =>
				transactions.filter((tx) => tx.paymentDate !== null && inRange(tx.paymentDate, startDate, endDate))
			),
			getTransactionsByDueDateOrCreationDate: jest.fn(async (startDate: dayjs.Dayjs, endDate: dayjs.Dayjs) =>
				transactions.filter(
					(tx) => inRange(tx.dueDate, startDate, endDate) || inRange(tx.createDate, startDate, endDate)
				)
			),
			getTransactionByCreationDate: jest.fn(async (startDate: dayjs.Dayjs, endDate: dayjs.Dayjs) =>
				transactions.filter((tx) => inRange(tx.createDate, startDate, endDate))
			),
			getUnpaidTransactionsUntil: jest.fn(async (endDate: dayjs.Dayjs) =>
				transactions.filter((tx) => tx.paymentDate === null && !tx.dueDate.isAfter(endDate.endOf("day")))
			),
			getPaidBalanceBefore: jest.fn(async (date: dayjs.Dayjs) =>
				transactions.reduce((acc, tx) => {
					if (!tx.paymentDate || !tx.paymentDate.isBefore(date.startOf("day"))) return acc
					return acc + (tx.type === TransactionType.INCOME ? tx.amount : -tx.amount)
				}, 0)
			),
			getFirstYear: jest.fn(async () => currentMonth.year() - 1),
			getLastYear: jest.fn(async () => currentMonth.year() + 1),
			save: saveTransactionSpy,
			saveInInstallments: jest.fn(async (tx: Transaction) => [await saveTransactionSpy(tx)]),
			update: jest.fn(async (tx: Transaction) => tx),
		},
		planningsService: {
			getByDate: getPlanningsByDateSpy,
		},
	} as unknown as CoreServices

	return {
		services,
		transactions,
		saveTransactionSpy,
		getPlanningsByDateSpy,
	}
}

type ActiveTab = "dashboard" | "transactions" | "plannings"

const MultiTabShellHarness = () => {
	const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard")

	const titleByTab: Record<ActiveTab, string> = {
		dashboard: "Dashboard",
		transactions: "Transações",
		plannings: "Planejamentos",
	}

	return (
		<View className="flex-1">
			<AppHeader title={titleByTab[activeTab]} showDateFilter />

			<View className="flex-row gap-2 px-4 py-2">
				<Pressable accessibilityRole="button" onPress={() => setActiveTab("dashboard")}>
					<Text>Tab Dashboard</Text>
				</Pressable>
				<Pressable accessibilityRole="button" onPress={() => setActiveTab("transactions")}>
					<Text>Tab Transações</Text>
				</Pressable>
				<Pressable accessibilityRole="button" onPress={() => setActiveTab("plannings")}>
					<Text>Tab Planejamentos</Text>
				</Pressable>
			</View>

			{activeTab === "dashboard" ? <DashboardPage /> : null}
			{activeTab === "transactions" ? <TransactionsPage /> : null}
			{activeTab === "plannings" ? <PlanningsPage /> : null}

			<QuickTransactionFab />
			<TransactionModalHost />
		</View>
	)
}

const activeQueryClients: QueryClient[] = []

const renderShell = (children: ReactNode, services: CoreServices) => {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false, gcTime: 0 },
			mutations: { gcTime: 0 },
		},
	})
	activeQueryClients.push(queryClient)

	return render(
		<ThemeProvider>
			<CoreServicesProvider services={services}>
				<QueryClientProvider client={queryClient}>
					<PeriodFilterProvider>
						<TransactionModalProvider>{children}</TransactionModalProvider>
					</PeriodFilterProvider>
				</QueryClientProvider>
			</CoreServicesProvider>
		</ThemeProvider>
	)
}

describe("Navigation, PeriodFilterContext propagation, and Global FAB integration", () => {
	beforeEach(() => {
		jest.clearAllMocks()
	})

	afterEach(() => {
		for (const client of activeQueryClients) {
			client.clear()
		}
		activeQueryClients.length = 0
	})

	it("navigates to /settings when AppHeader gear button is pressed", async () => {
		const { services } = createStatefulCoreServices()
		await renderShell(<MultiTabShellHarness />, services)

		await fireEvent.press(screen.getByRole("button", { name: "Configurações" }))
		expect(mockPush).toHaveBeenCalledWith("/settings")
	})

	it("propagates PeriodFilterContext month and year updates across DashboardPage, TransactionsPage, and PlanningsPage", async () => {
		const { services, getPlanningsByDateSpy } = createStatefulCoreServices()
		const currentMonth = dayjs().startOf("month").locale("pt-br")
		const nextMonth = currentMonth.add(1, "month").locale("pt-br")
		const nextYear = currentMonth.year() + 1

		await renderShell(<MultiTabShellHarness />, services)

		expect(await screen.findByText("Aluguel Atual")).toBeTruthy()
		expect(screen.getAllByText(currentMonth.format("MMMM YYYY")).length).toBeGreaterThanOrEqual(1)

		// Advance one month via DateFilter inside AppHeader
		await fireEvent.press(screen.getByRole("button", { name: "Próximo mês" }))

		await waitFor(() => {
			expect(screen.getAllByText(nextMonth.format("MMMM YYYY")).length).toBeGreaterThanOrEqual(1)
		})

		// Switch to Transações and verify nextMonth transaction & period header are active
		await fireEvent.press(screen.getByRole("button", { name: "Tab Transações" }))
		expect(await screen.findByText("Bônus Próximo Mês")).toBeTruthy()
		expect(screen.queryByText("Aluguel Atual")).toBeNull()
		expect(screen.getAllByText(nextMonth.format("MMMM YYYY")).length).toBeGreaterThanOrEqual(1)

		// Switch to Planejamentos and verify getByDate uses the updated month/year
		await fireEvent.press(screen.getByRole("button", { name: "Tab Planejamentos" }))
		await waitFor(() => {
			expect(getPlanningsByDateSpy).toHaveBeenCalledWith(nextMonth.month(), nextMonth.year())
			expect(screen.getByText(/R\$\s*600,00/)).toBeTruthy()
		})

		// Change month to Janeiro and year to nextYear via DateFilter SelectSheets
		await fireEvent.press(screen.getByRole("button", { name: "Selecionar mês" }))
		await fireEvent.press(screen.getByRole("button", { name: "janeiro" }))

		await fireEvent.press(screen.getByRole("button", { name: "Selecionar ano" }))
		await fireEvent.press(screen.getByRole("button", { name: String(nextYear) }))

		await waitFor(() => {
			expect(getPlanningsByDateSpy).toHaveBeenCalledWith(0, nextYear)
			expect(screen.getByText(/R\$\s*900,00/)).toBeTruthy()
		})

		// Switch back to Transações and confirm January of nextYear propagated there too
		await fireEvent.press(screen.getByRole("button", { name: "Tab Transações" }))
		expect(await screen.findByText("Show Janeiro")).toBeTruthy()
		expect(screen.getAllByText(`janeiro ${nextYear}`).length).toBeGreaterThanOrEqual(1)
	})

	it("opens TransactionFormModal via QuickTransactionFab and TransactionModalHost and persists a new transaction", async () => {
		const { services, saveTransactionSpy } = createStatefulCoreServices()

		await renderShell(
			<View className="flex-1">
				<AppHeader title="Transações" showDateFilter />
				<TransactionsPage />
				<QuickTransactionFab />
				<TransactionModalHost />
			</View>,
			services
		)

		expect(await screen.findByText("Salário Atual")).toBeTruthy()
		expect(screen.queryByText("Crie uma nova entrada ou saída para suas transações.")).toBeNull()

		await fireEvent.press(screen.getByRole("button", { name: "Nova transação" }))

		expect(await screen.findByText("Crie uma nova entrada ou saída para suas transações.")).toBeTruthy()

		await fireEvent.changeText(screen.getByLabelText("Descrição"), "Café Especial")
		await fireEvent.changeText(screen.getByLabelText("Valor da transação"), "3250")
		await fireEvent.press(screen.getByRole("button", { name: "Salvar" }))

		await waitFor(() => {
			expect(saveTransactionSpy).toHaveBeenCalledTimes(1)
		})

		const createdArg = saveTransactionSpy.mock.calls[0][0] as Transaction
		expect(createdArg.description).toBe("Café Especial")
		expect(createdArg.amount).toBe(32.5)
		expect(createdArg.type).toBe(TransactionType.EXPENSE)

		await waitFor(() => {
			expect(toast.success).toHaveBeenCalledWith("Transação salva com sucesso")
			expect(screen.queryByText("Crie uma nova entrada ou saída para suas transações.")).toBeNull()
			expect(screen.getByText("Café Especial")).toBeTruthy()
		})
	})
})
