import { getErrorMessage } from "@cash-fluence/core"
import { useCoreServices } from "@cash-fluence/core/react"
import { useQueryClient } from "@tanstack/react-query"
import { Download, Upload } from "lucide-react-native"
import { useMemo, useState } from "react"
import { Text, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { ConfirmDialog } from "../../components/ui/confirm-dialog.component"
import { useTheme } from "../../contexts/theme.context"
import { MobileBackupService } from "../services/mobile-backup.service"

interface PendingImport {
	fileName: string
	rawJson: string
}

export interface BackupSettingsCardProps {
	mobileBackupService?: MobileBackupService
}

export const BackupSettingsCard = ({ mobileBackupService }: BackupSettingsCardProps) => {
	const { backupService } = useCoreServices()
	const queryClient = useQueryClient()
	const { resolvedTheme } = useTheme()
	const [isProcessing, setIsProcessing] = useState(false)
	const [pendingImport, setPendingImport] = useState<PendingImport | null>(null)

	const resolvedBackupService = useMemo(
		() => mobileBackupService ?? new MobileBackupService({ backupService }),
		[mobileBackupService, backupService]
	)

	const iconColor = resolvedTheme === "dark" ? "#fafafa" : "#0a0a0a"

	const handleExportBackup = async () => {
		setIsProcessing(true)
		try {
			await resolvedBackupService.exportBackup()
			toast.success("Backup exportado com sucesso")
		} catch (error) {
			toast.error(getErrorMessage(error) || "Não foi possível exportar o backup")
		} finally {
			setIsProcessing(false)
		}
	}

	const handlePickImportBackup = async () => {
		setIsProcessing(true)
		try {
			const picked = await resolvedBackupService.pickImportBackup()
			if (picked.canceled) return

			setPendingImport({
				fileName: picked.fileName,
				rawJson: picked.rawJson,
			})
		} catch (error) {
			toast.error(getErrorMessage(error) || "Não foi possível ler o arquivo de backup")
		} finally {
			setIsProcessing(false)
		}
	}

	const handleConfirmImport = async () => {
		if (!pendingImport) return

		setIsProcessing(true)
		try {
			await resolvedBackupService.confirmImportBackup(pendingImport.rawJson)
			await queryClient.invalidateQueries()
			toast.success("Backup importado com sucesso")
		} catch (error) {
			toast.error(getErrorMessage(error) || "Não foi possível importar o backup")
		} finally {
			setPendingImport(null)
			setIsProcessing(false)
		}
	}

	return (
		<>
			<Card>
				<CardHeader>
					<CardTitle>Backup em JSON</CardTitle>
					<CardDescription>
						Exporte seus dados para um arquivo JSON ou restaure um backup existente.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<View className="flex-row gap-2">
						<Button
							variant="outline"
							className="flex-1"
							accessibilityLabel="Exportar backup"
							disabled={isProcessing}
							onPress={() => void handleExportBackup()}
						>
							<Download size={16} color={iconColor} />
							<Text className="text-sm font-medium text-foreground">Exportar backup</Text>
						</Button>
						<Button
							variant="outline"
							className="flex-1"
							accessibilityLabel="Importar backup"
							disabled={isProcessing}
							onPress={() => void handlePickImportBackup()}
						>
							<Upload size={16} color={iconColor} />
							<Text className="text-sm font-medium text-foreground">Importar backup</Text>
						</Button>
					</View>
				</CardContent>
			</Card>

			<ConfirmDialog
				open={pendingImport !== null}
				onOpenChange={(isOpen) => {
					if (!isOpen) setPendingImport(null)
				}}
				title="Importar backup?"
				description={
					pendingImport
						? `A importação do arquivo "${pendingImport.fileName}" substituirá todos os dados atuais (categorias, transações, planejamentos e recorrências). Esta ação não pode ser desfeita.`
						: undefined
				}
				confirmLabel="Importar backup"
				cancelLabel="Cancelar"
				variant="destructive"
				isLoading={isProcessing}
				onConfirm={handleConfirmImport}
			/>
		</>
	)
}
