import { fireEvent, render, screen, waitFor } from "@testing-library/react-native"
import Storage from "expo-sqlite/kv-store"
import { Text } from "react-native"
import { ThemeProvider } from "../../contexts/theme.context"
import { TransactionModalProvider, useTransactionModal } from "../../contexts/transaction-modal.context"
import { QuickTransactionFab } from "./quick-transaction-fab.component"

jest.mock("lucide-react-native", () => {
	const mockReact = jest.requireActual("react") as typeof import("react")
	const { View: mockView } = jest.requireActual("react-native") as typeof import("react-native")

	return {
		Plus: (props: { color?: string; size?: number }) =>
			mockReact.createElement(mockView, {
				testID: "lucide-Plus",
				accessibilityHint: props.color,
			}),
	}
})

const ModalStateObserver = () => {
	const { isOpen, editingTransaction } = useTransactionModal()
	return (
		<>
			<Text testID="modal-is-open">{String(isOpen)}</Text>
			<Text testID="modal-editing">{editingTransaction ? "editing" : "creating"}</Text>
		</>
	)
}

const renderFab = () =>
	render(
		<ThemeProvider>
			<TransactionModalProvider>
				<ModalStateObserver />
				<QuickTransactionFab />
			</TransactionModalProvider>
		</ThemeProvider>
	)

describe("QuickTransactionFab", () => {
	it("renders Nova transação label and opens create transaction modal when pressed", async () => {
		await renderFab()

		expect(screen.getByTestId("modal-is-open").props.children).toBe("false")
		expect(screen.getByText("Nova transação")).toBeTruthy()

		await fireEvent.press(screen.getByRole("button", { name: "Nova transação" }))

		expect(screen.getByTestId("modal-is-open").props.children).toBe("true")
		expect(screen.getByTestId("modal-editing").props.children).toBe("creating")
	})

	it("uses light icon contrast in light mode and dark icon contrast in dark mode", async () => {
		await Storage.setItemAsync("cash-fluence-theme", "light")
		const lightView = await renderFab()

		await waitFor(() => {
			expect(screen.getByTestId("lucide-Plus").props.accessibilityHint).toBe("#fafafa")
		})
		await lightView.unmount()

		await Storage.setItemAsync("cash-fluence-theme", "dark")
		await renderFab()

		await waitFor(() => {
			expect(screen.getByTestId("lucide-Plus").props.accessibilityHint).toBe("#171717")
		})
	})
})
