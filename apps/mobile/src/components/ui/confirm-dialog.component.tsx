import { Modal, Text, View } from "react-native"
import { Button } from "./button.component"

export interface ConfirmDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	title: string
	description?: string
	confirmLabel?: string
	cancelLabel?: string
	variant?: "default" | "destructive"
	isLoading?: boolean
	onConfirm: () => void | Promise<void>
}

export const ConfirmDialog = ({
	open,
	onOpenChange,
	title,
	description,
	confirmLabel = "Confirmar",
	cancelLabel = "Cancelar",
	variant = "default",
	isLoading = false,
	onConfirm,
}: ConfirmDialogProps) => {
	const handleCancel = () => {
		if (isLoading) return
		onOpenChange(false)
	}

	return (
		<Modal visible={open} transparent animationType="fade" onRequestClose={handleCancel}>
			<View className="flex-1 items-center justify-center bg-black/60 px-6">
				<View className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-lg">
					<Text className="text-lg font-semibold text-card-foreground">{title}</Text>
					{description ? <Text className="mt-2 text-sm text-muted-foreground">{description}</Text> : null}

					<View className="mt-5 flex-row justify-end gap-2.5">
						<Button variant="outline" disabled={isLoading} onPress={handleCancel}>
							{cancelLabel}
						</Button>
						<Button
							variant={variant === "destructive" ? "destructive" : "default"}
							loading={isLoading}
							disabled={isLoading}
							onPress={() => void onConfirm()}
						>
							{confirmLabel}
						</Button>
					</View>
				</View>
			</View>
		</Modal>
	)
}
