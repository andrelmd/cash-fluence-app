import { Transaction, TransactionType } from "@cash-fluence/core"
import { fireEvent, render, screen } from "@testing-library/react-native"
import dayjs from "dayjs"
import { Pressable, Text } from "react-native"
import { TransactionModalProvider, useTransactionModal } from "./transaction-modal.context"

const sampleTransaction = new Transaction({
	id: 42,
	description: "Supermercado",
	amount: 150,
	type: TransactionType.EXPENSE,
	dueDate: dayjs("2026-04-15"),
})

const ModalHarness = () => {
	const { isOpen, editingTransaction, openCreateTransaction, openEditTransaction, closeTransactionModal } =
		useTransactionModal()

	return (
		<>
			<Text testID="modal-open">{String(isOpen)}</Text>
			<Text testID="editing-description">{editingTransaction?.description ?? "none"}</Text>
			<Pressable accessibilityRole="button" accessibilityLabel="Criar" onPress={openCreateTransaction}>
				<Text>Criar</Text>
			</Pressable>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Editar"
				onPress={() => openEditTransaction(sampleTransaction)}
			>
				<Text>Editar</Text>
			</Pressable>
			<Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={closeTransactionModal}>
				<Text>Fechar</Text>
			</Pressable>
		</>
	)
}

const InvalidConsumer = () => {
	useTransactionModal()
	return null
}

describe("TransactionModalProvider", () => {
	it("manages create, edit, and close modal state", async () => {
		await render(
			<TransactionModalProvider>
				<ModalHarness />
			</TransactionModalProvider>
		)

		expect(screen.getByTestId("modal-open").props.children).toBe("false")
		expect(screen.getByTestId("editing-description").props.children).toBe("none")

		await fireEvent.press(screen.getByRole("button", { name: "Criar" }))
		expect(screen.getByTestId("modal-open").props.children).toBe("true")
		expect(screen.getByTestId("editing-description").props.children).toBe("none")

		await fireEvent.press(screen.getByRole("button", { name: "Editar" }))
		expect(screen.getByTestId("modal-open").props.children).toBe("true")
		expect(screen.getByTestId("editing-description").props.children).toBe("Supermercado")

		await fireEvent.press(screen.getByRole("button", { name: "Fechar" }))
		expect(screen.getByTestId("modal-open").props.children).toBe("false")
		expect(screen.getByTestId("editing-description").props.children).toBe("none")
	})

	it("throws when useTransactionModal is used outside TransactionModalProvider", async () => {
		const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => undefined)
		await expect(render(<InvalidConsumer />)).rejects.toThrow(
			"useTransactionModal must be used within a TransactionModalProvider"
		)
		consoleErrorSpy.mockRestore()
	})
})
