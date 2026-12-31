import { useSync } from "@cash-fluence/core/react"
import dayjs from "dayjs"
import { Laptop, Loader2, Plus, RefreshCw, Smartphone, Trash2, User, Wifi } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Badge } from "../../components/ui/badge.component"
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
import { Input } from "../../components/ui/input.component"
import { Label } from "../../components/ui/label.component"
import { Switch } from "../../components/ui/switch.component"
import { PairingDialog } from "./pairing-dialog.component"

export const SyncSettingsCard = () => {
	const { coordinator, status } = useSync()
	const [isPairingOpen, setIsPairingOpen] = useState(false)
	const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false)
	const [isLeaving, setIsLeaving] = useState(false)
	const [ownerNameInput, setOwnerNameInput] = useState(status.deviceState?.ownerName ?? "")
	const [isSavingOwner, setIsSavingOwner] = useState(false)

	useEffect(() => {
		setOwnerNameInput(status.deviceState?.ownerName ?? "")
	}, [status.deviceState?.ownerName])

	const autoSyncEnabled = status.deviceState?.autoSyncEnabled ?? true
	const isPaired = status.peers.length > 0

	const handleSaveOwnerName = async () => {
		setIsSavingOwner(true)
		try {
			await coordinator.setOwnerName(ownerNameInput)
			toast.success(
				ownerNameInput.trim() ? `Nome padrão salvo como "${ownerNameInput.trim()}".` : "Nome padrão removido."
			)
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Erro ao salvar nome padrão.")
		} finally {
			setIsSavingOwner(false)
		}
	}

	const handleToggleAutoSync = async (checked: boolean) => {
		try {
			await coordinator.setAutoSyncEnabled(checked)
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Erro ao atualizar configuração.")
		}
	}

	const handleSyncNow = async () => {
		try {
			const count = await coordinator.syncNow()
			if (count > 0) {
				toast.success(`Sincronização concluída (${count} alterações aplicadas).`)
			} else {
				toast.success("Tudo já está sincronizado.")
			}
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Erro ao sincronizar.")
		}
	}

	const handleRemovePeer = async (deviceId: string, deviceName: string) => {
		try {
			await coordinator.removePeer(deviceId)
			toast.success(`Dispositivo "${deviceName}" removido.`)
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Erro ao remover dispositivo.")
		}
	}

	const handleLeaveGroup = async () => {
		setIsLeaving(true)
		try {
			await coordinator.leaveGroup()
			toast.success("Você saiu do grupo de sincronização.")
			setIsLeaveDialogOpen(false)
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Erro ao sair do grupo de sincronização.")
		} finally {
			setIsLeaving(false)
		}
	}

	return (
		<>
			<Card>
				<CardHeader>
					<div className="flex items-start justify-between gap-4">
						<div>
							<CardTitle className="flex items-center gap-2 text-base">
								<Wifi className="h-4 w-4" />
								Sincronização na Rede Local (Wi-Fi)
							</CardTitle>
							<CardDescription>
								Sincronize N dispositivos diretamente entre si pela LAN, sem passar pela internet.
							</CardDescription>
						</div>
						<Badge variant={status.isRunning ? "secondary" : "outline"}>
							{status.isRunning ? "Ativo na LAN" : "Offline"}
						</Badge>
					</div>
				</CardHeader>

				<CardContent className="flex flex-col gap-4">
					<div className="flex flex-col gap-2 rounded-md border p-3">
						<Label htmlFor="sync-owner-name" className="flex items-center gap-1.5 text-sm font-medium">
							<User className="h-3.5 w-3.5 text-muted-foreground" />
							Seu nome padrão nas transações
						</Label>
						<span className="text-xs text-muted-foreground">
							Novas transações e recorrências criadas neste aparelho já virão preenchidas com este nome.
						</span>
						<div className="flex gap-2">
							<Input
								id="sync-owner-name"
								placeholder="Ex.: André"
								value={ownerNameInput}
								onChange={(e) => setOwnerNameInput(e.target.value)}
							/>
							<Button size="sm" variant="outline" onClick={handleSaveOwnerName} disabled={isSavingOwner}>
								{isSavingOwner ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
							</Button>
						</div>
					</div>

					<div className="flex items-center justify-between rounded-md border p-3">
						<div className="flex flex-col">
							<span className="text-sm font-medium">Sincronização automática</span>
							<span className="text-xs text-muted-foreground">
								Sincroniza automaticamente quando dispositivos pareados estão na mesma rede.
							</span>
						</div>
						<Switch checked={autoSyncEnabled} onCheckedChange={handleToggleAutoSync} />
					</div>

					<div className="flex flex-wrap gap-2">
						<Button size="sm" onClick={() => setIsPairingOpen(true)}>
							<Plus className="mr-1.5 h-4 w-4" />
							Parear novo dispositivo
						</Button>
						{isPaired && (
							<Button size="sm" variant="outline" onClick={handleSyncNow} disabled={status.isSyncing}>
								{status.isSyncing ? (
									<Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
								) : (
									<RefreshCw className="mr-1.5 h-4 w-4" />
								)}
								Sincronizar agora
							</Button>
						)}
					</div>

					{status.lastError && (
						<div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
							{status.lastError}
						</div>
					)}

					<div className="flex flex-col gap-2">
						<span className="text-xs font-medium text-muted-foreground">
							Dispositivos pareados ({status.peers.length})
						</span>
						{status.peers.length === 0 ? (
							<p className="rounded-md border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
								Nenhum dispositivo pareado ainda. Clique em &quot;Parear novo dispositivo&quot; para
								começar.
							</p>
						) : (
							<div className="flex flex-col gap-2">
								{status.peers.map((peer) => {
									const isOnline = status.onlinePeerIds.includes(peer.deviceId)
									const Icon = peer.platform === "mobile" ? Smartphone : Laptop
									return (
										<div
											key={peer.deviceId}
											className="flex items-center justify-between gap-2 rounded-md border px-3 py-2"
										>
											<div className="flex items-center gap-2.5">
												<Icon className="h-4 w-4 text-muted-foreground" />
												<div className="flex flex-col">
													<span className="flex items-center gap-2 text-sm font-medium">
														{peer.deviceName}
														<Badge
															variant={isOnline ? "default" : "outline"}
															className="px-1.5 py-0 text-[10px]"
														>
															{isOnline ? "Na rede" : "Ausente"}
														</Badge>
													</span>
													<span className="text-xs text-muted-foreground">
														{peer.lastSeenAt
															? `Visto ${dayjs(peer.lastSeenAt).fromNow()}`
															: "Ainda não sincronizado"}
													</span>
												</div>
											</div>
											<Button
												size="icon"
												variant="ghost"
												onClick={() => handleRemovePeer(peer.deviceId, peer.deviceName)}
												aria-label={`Remover ${peer.deviceName}`}
											>
												<Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
											</Button>
										</div>
									)
								})}
							</div>
						)}
					</div>

					{isPaired && (
						<div className="flex flex-col items-start gap-2 rounded-lg border border-destructive/40 p-4">
							<span className="font-medium">Sair do grupo de sincronização</span>
							<p className="text-sm text-muted-foreground">
								Desconecta este aparelho de todos os dispositivos do grupo e apaga a chave de
								sincronização local. Seus dados financeiros locais não são removidos.
							</p>
							<Button variant="destructive" onClick={() => setIsLeaveDialogOpen(true)}>
								Sair do grupo de sincronização
							</Button>
						</div>
					)}
				</CardContent>
			</Card>

			<PairingDialog open={isPairingOpen} onOpenChange={setIsPairingOpen} />

			<Dialog open={isLeaveDialogOpen} onOpenChange={setIsLeaveDialogOpen}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle>Sair do grupo de sincronização?</DialogTitle>
						<DialogDescription>
							Este dispositivo deixará de sincronizar com todos os aparelhos pareados e a chave do grupo
							será apagada localmente. Seus dados financeiros locais não serão removidos.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsLeaveDialogOpen(false)} disabled={isLeaving}>
							Cancelar
						</Button>
						<Button variant="destructive" onClick={handleLeaveGroup} disabled={isLeaving}>
							{isLeaving && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
							Sair do grupo
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	)
}
