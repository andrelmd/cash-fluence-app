import { getErrorMessage } from "@cash-fluence/core"
import { useQueryClient } from "@tanstack/react-query"
import { DownloadIcon, FolderOpenIcon, UploadIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../../components/ui/dialog.component"
import { Separator } from "../../components/ui/separator.component"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/ui/tooltip.component"
import { DatabaseInfo } from "../../database/interfaces/database-info.interface"
import { databaseSettingsService } from "../services/database-settings-service-impl"

interface PendingOverwrite {
	folder: string
	targetPath: string
}

export const DatabaseCard = () => {
	const queryClient = useQueryClient()
	const [databaseInfo, setDatabaseInfo] = useState<DatabaseInfo | null>(null)
	const [loadError, setLoadError] = useState<string | null>(null)
	const [pendingOverwrite, setPendingOverwrite] = useState<PendingOverwrite | null>(null)
	const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
	const [isProcessing, setIsProcessing] = useState(false)

	useEffect(() => {
		let isActive = true

		databaseSettingsService
			.getInfo()
			.then((info) => {
				if (isActive) setDatabaseInfo(info)
			})
			.catch((error) => {
				if (isActive) setLoadError(getErrorMessage(error))
			})

		return () => {
			isActive = false
		}
	}, [])

	const runOperation = (
		operation: () => Promise<void>,
		messages: { loading: string; success: string; error: string }
	) => {
		setIsProcessing(true)
		const promise = operation().catch((error) => {
			setIsProcessing(false)
			throw error
		})

		toast.promise(promise, messages)
	}

	const startMove = (folder: string, overwrite: boolean) => {
		setPendingOverwrite(null)
		runOperation(() => databaseSettingsService.moveDatabase(folder, overwrite), {
			loading: "Movendo banco de dados...",
			success: "Banco de dados movido com sucesso",
			error: "Não foi possível mover o banco de dados",
		})
	}

	const handleChangeLocation = async () => {
		try {
			const folder = await databaseSettingsService.pickFolder()
			if (!folder) return

			const destination = await databaseSettingsService.checkMoveDestination(folder)

			if (destination.isSameLocation) {
				toast.error("O banco de dados já está salvo nesta pasta.")
				return
			}

			if (destination.exists) {
				setPendingOverwrite({ folder, targetPath: destination.targetPath })
				return
			}

			startMove(folder, false)
		} catch (error) {
			toast.error(getErrorMessage(error))
		}
	}

	const handleConfirmDelete = () => {
		setIsDeleteDialogOpen(false)
		runOperation(() => databaseSettingsService.deleteDatabase(), {
			loading: "Excluindo banco de dados...",
			success: "Banco de dados excluído com sucesso",
			error: "Não foi possível excluir o banco de dados",
		})
	}

	const handleExportBackup = async () => {
		setIsProcessing(true)
		try {
			const result = await databaseSettingsService.exportBackup()
			if (result.canceled) return

			toast.success("Backup exportado com sucesso")
		} catch (error) {
			toast.error(getErrorMessage(error) || "Não foi possível exportar o backup")
		} finally {
			setIsProcessing(false)
		}
	}

	const handleConfirmImport = async () => {
		setIsImportDialogOpen(false)
		setIsProcessing(true)
		try {
			const result = await databaseSettingsService.importBackup()
			if (result.canceled) return

			await queryClient.invalidateQueries()
			toast.success("Backup importado com sucesso")
		} catch (error) {
			toast.error(getErrorMessage(error) || "Não foi possível importar o backup")
		} finally {
			setIsProcessing(false)
		}
	}

	return (
		<>
			<Card>
				<CardHeader>
					<CardTitle>Banco de dados</CardTitle>
					<CardDescription>
						Escolha onde o arquivo do banco de dados é salvo ou exclua todos os dados.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-6">
					<div className="flex flex-col gap-2">
						<span className="text-sm font-medium">Arquivo atual</span>
						<div className="flex min-h-9 w-full items-center gap-1 rounded-md border border-input bg-transparent py-1 pr-1 pl-3 shadow-xs dark:bg-input/30">
							<div className="min-w-0 flex-1">
								{databaseInfo ? (
									<code className="block truncate text-sm" title={databaseInfo.path}>
										{databaseInfo.path}
									</code>
								) : loadError ? (
									<span className="block truncate text-sm text-destructive" title={loadError}>
										{loadError}
									</span>
								) : (
									<span className="text-sm text-muted-foreground">Carregando...</span>
								)}
							</div>
							<Separator orientation="vertical" className="h-5" />
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										size="icon-sm"
										variant="ghost"
										className="shrink-0"
										aria-label="Alterar local"
										onClick={handleChangeLocation}
										disabled={isProcessing || !databaseInfo}
									>
										<FolderOpenIcon />
									</Button>
								</TooltipTrigger>
								<TooltipContent className="max-w-xs">
									Move o banco de dados atual e todos os seus dados para a pasta escolhida. O
									aplicativo será reiniciado após a movimentação.
								</TooltipContent>
							</Tooltip>
						</div>
					</div>

					<div className="flex flex-col gap-3 rounded-lg border p-4">
						<div className="flex flex-col gap-1">
							<span className="font-medium">Backup em JSON</span>
							<p className="text-sm text-muted-foreground">
								Exporte seus dados para um arquivo JSON ou restaure um backup existente.
							</p>
						</div>
						<div className="flex flex-wrap gap-2">
							<Button
								variant="outline"
								onClick={handleExportBackup}
								disabled={isProcessing || !databaseInfo}
							>
								<DownloadIcon />
								Exportar backup
							</Button>
							<Button
								variant="outline"
								onClick={() => setIsImportDialogOpen(true)}
								disabled={isProcessing || !databaseInfo}
							>
								<UploadIcon />
								Importar backup
							</Button>
						</div>
					</div>

					<div className="flex flex-col items-start gap-2 rounded-lg border border-destructive/40 p-4">
						<span className="font-medium">Excluir banco de dados</span>
						<p className="text-sm text-muted-foreground">
							Remove permanentemente todos os dados. Um banco de dados vazio será criado novamente no
							mesmo local após a reinicialização.
						</p>
						<Button
							variant="destructive"
							onClick={() => setIsDeleteDialogOpen(true)}
							disabled={isProcessing || !databaseInfo}
						>
							Excluir banco de dados
						</Button>
					</div>
				</CardContent>
			</Card>

			<Dialog
				open={pendingOverwrite !== null}
				onOpenChange={(isOpen) => {
					if (!isOpen) setPendingOverwrite(null)
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Substituir banco de dados existente?</DialogTitle>
						<DialogDescription>
							Já existe um arquivo de banco de dados no local escolhido. Sobrescrevê-lo substituirá os
							dados do arquivo existente pelos dados do banco atual.
						</DialogDescription>
					</DialogHeader>
					{pendingOverwrite && (
						<code className="rounded-md bg-muted px-3 py-2 text-sm break-all">
							{pendingOverwrite.targetPath}
						</code>
					)}
					<DialogFooter>
						<Button variant="outline" onClick={() => setPendingOverwrite(null)}>
							Cancelar
						</Button>
						<Button
							variant="destructive"
							onClick={() => {
								if (pendingOverwrite) startMove(pendingOverwrite.folder, true)
							}}
						>
							Sobrescrever
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Importar backup?</DialogTitle>
						<DialogDescription>
							A importação substituirá todos os dados atuais (categorias, transações, planejamentos e
							recorrências) pelo conteúdo do arquivo selecionado. Esta ação não pode ser desfeita.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsImportDialogOpen(false)}>
							Cancelar
						</Button>
						<Button variant="destructive" onClick={handleConfirmImport}>
							Importar backup
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Excluir banco de dados?</DialogTitle>
						<DialogDescription>
							Todos os dados serão excluídos permanentemente. Um banco de dados vazio será criado
							novamente no mesmo local após a reinicialização do aplicativo.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
							Cancelar
						</Button>
						<Button variant="destructive" onClick={handleConfirmDelete}>
							Excluir banco de dados
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	)
}
