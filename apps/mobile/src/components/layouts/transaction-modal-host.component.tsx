import { useTransactionModal } from "../../contexts/transaction-modal.context"
import { TransactionFormModal } from "../../transactions/components/transaction-form-modal.component"

export const TransactionModalHost = () => {
	const { isOpen, editingTransaction, closeTransactionModal } = useTransactionModal()

	return (
		<TransactionFormModal
			open={isOpen}
			transaction={editingTransaction}
			onOpenChange={(open) => {
				if (!open) {
					closeTransactionModal()
				}
			}}
			onClose={closeTransactionModal}
		/>
	)
}
