import { Transaction } from "@cash-fluence/core"
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"

export interface TransactionModalContextValue {
	isOpen: boolean
	editingTransaction: Transaction | null
	openCreateTransaction: () => void
	openEditTransaction: (transaction: Transaction) => void
	closeTransactionModal: () => void
}

const TransactionModalContext = createContext<TransactionModalContextValue | undefined>(undefined)

export interface TransactionModalProviderProps {
	children: ReactNode
}

export const TransactionModalProvider = ({ children }: TransactionModalProviderProps) => {
	const [isOpen, setIsOpen] = useState(false)
	const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)

	const openCreateTransaction = useCallback(() => {
		setEditingTransaction(null)
		setIsOpen(true)
	}, [])

	const openEditTransaction = useCallback((transaction: Transaction) => {
		setEditingTransaction(transaction)
		setIsOpen(true)
	}, [])

	const closeTransactionModal = useCallback(() => {
		setIsOpen(false)
		setEditingTransaction(null)
	}, [])

	const value = useMemo<TransactionModalContextValue>(
		() => ({
			isOpen,
			editingTransaction,
			openCreateTransaction,
			openEditTransaction,
			closeTransactionModal,
		}),
		[isOpen, editingTransaction, openCreateTransaction, openEditTransaction, closeTransactionModal]
	)

	return <TransactionModalContext.Provider value={value}>{children}</TransactionModalContext.Provider>
}

export const useTransactionModal = (): TransactionModalContextValue => {
	const context = useContext(TransactionModalContext)
	if (context === undefined) {
		throw new Error("useTransactionModal must be used within a TransactionModalProvider")
	}
	return context
}
