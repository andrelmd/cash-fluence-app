import { getErrorMessage, type Transaction } from "@cash-fluence/core"
import { useDeleteTransaction, useFetchTransactions } from "@cash-fluence/core/react"
import { useState } from "react"
import { Modal, Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"

export interface TransactionDeleteInstallmentsDialogProps {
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
	const { mutateAsync: deleteTransaction, isPending } = useDeleteTransaction()
	const { data: installments, isLoading } = useFetchTransactions({ installmentCode })
	const [isDeletingAll, setIsDeletingAll] = useState(false)

	const isBusy = isPending || isDeletingAll

	const handleClose = () => {
		if (isBusy) return
		onOpenChange(false)
	}

	const handleDeleteSingle = async () => {
		if (isBusy) return
		try {
			await deleteTransaction(transaction)
			toast.success("Transação excluída com sucesso")
			onOpenChange(false)
		} catch (error) {
			toast.error(getErrorMessage(error))
		}
	}

	const handleDeleteAll = async () => {
		if (isBusy || !installments) return
		setIsDeletingAll(true)
		try {
			await Promise.all(installments.map((item) => deleteTransaction(item)))
			toast.success("Parcelas excluídas com sucesso")
			onOpenChange(false)
		} catch (error) {
			toast.error(getErrorMessage(error))
		} finally {
			setIsDeletingAll(false)
		}
	}

	return (
		<Modal visible={open} transparent animationType="fade" onRequestClose={handleClose}>
			<View className="flex-1 items-center justify-center bg-black/60 px-6">
				<View className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-lg">
					<Text className="text-lg font-semibold text-card-foreground">Excluir parcelas</Text>
					<Text className="mt-2 text-sm text-muted-foreground">
						Deseja remover todas as parcelas da transação {transaction.description}?
					</Text>

					<View className="mt-5 gap-2">
						<Button
							variant="destructive"
							loading={isDeletingAll}
							disabled={isBusy || isLoading || !installments}
							onPress={() => void handleDeleteAll()}
						>
							Excluir todas as parcelas
						</Button>
						<Button
							variant="outline"
							loading={isPending && !isDeletingAll}
							disabled={isBusy}
							onPress={() => void handleDeleteSingle()}
						>
							Não, apenas esta
						</Button>
						<Button variant="ghost" disabled={isBusy} onPress={handleClose}>
							Cancelar
						</Button>
					</View>
				</View>
			</View>
		</Modal>
	)
}

export const TransactionDeleteInstallmentsDialog = ({
	transaction,
	open,
	onOpenChange,
}: TransactionDeleteInstallmentsDialogProps) => {
	if (!open || !transaction.installmentCode) return null

	return (
		<TransactionDeleteInstallmentsDialogContent
			transaction={transaction}
			installmentCode={transaction.installmentCode}
			open={open}
			onOpenChange={onOpenChange}
		/>
	)
}
