import { Transaction } from "@cash-fluence/core"
import { useDeleteTransaction, useFetchTransactions } from "@cash-fluence/core/react"
import { useCallback } from "react"
import { Button } from "../../components/ui/button.component"
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "../../components/ui/dialog.component"

interface TransactionDeleteInstallmentsDialogProps {
	transaction: Transaction
	open: boolean
	onOpenChange: (open: boolean) => void
}

interface TransactionDeleteInstallmentsDialogContentProps extends TransactionDeleteInstallmentsDialogProps {
	installmentCode: string
}

const TransactionDeleteInstallmentsDialogContent = ({
	transaction,
	installmentCode,
	open,
	onOpenChange,
}: TransactionDeleteInstallmentsDialogContentProps) => {
	const { mutateAsync: deleteFn } = useDeleteTransaction()
	const { data } = useFetchTransactions({ installmentCode })

	const handleDeleteAll = useCallback(async () => {
		if (!data) return
		await Promise.all(data.map((item) => deleteFn(item)))
		onOpenChange(false)
	}, [data, deleteFn, onOpenChange])

	const handleOnDelete = async () => {
		await deleteFn(transaction)
		onOpenChange(false)
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>Deseja remover todas as parcelas da transação {transaction.description}?</DialogHeader>
				<DialogFooter>
					<div className="flex justify-between w-full">
						<Button onClick={handleOnDelete}>Não, apenas está</Button>
						<Button onClick={handleDeleteAll} variant={"destructive"}>
							Excluir todas as parcelas
						</Button>
					</div>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}

export const TransactionDeleteInstallmentsDialog = ({
	transaction,
	open,
	onOpenChange,
}: TransactionDeleteInstallmentsDialogProps) => {
	const { installmentCode } = transaction

	if (!installmentCode) return null

	return (
		<TransactionDeleteInstallmentsDialogContent
			transaction={transaction}
			installmentCode={installmentCode}
			open={open}
			onOpenChange={onOpenChange}
		/>
	)
}
