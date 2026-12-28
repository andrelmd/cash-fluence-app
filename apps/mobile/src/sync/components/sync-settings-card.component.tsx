import { useSync } from "@cash-fluence/core/react"
import dayjs from "dayjs"
import { Laptop, Plus, RefreshCw, Smartphone, Trash2, User, Wifi } from "lucide-react-native"
import { useEffect, useState } from "react"
import { Pressable, Text, TextInput, View } from "react-native"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { ConfirmDialog } from "../../components/ui/confirm-dialog.component"
import { useTheme } from "../../contexts/theme.context"
import { PairingModal } from "./pairing-modal.component"

export const SyncSettingsCard = () => {
	const { coordinator, status } = useSync()
	const { resolvedTheme } = useTheme()
	const [isPairingOpen, setIsPairingOpen] = useState(false)
	const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false)
	const [isLeaving, setIsLeaving] = useState(false)
	const [ownerNameInput, setOwnerNameInput] = useState(status.deviceState?.ownerName ?? "")
	const [isSavingOwner, setIsSavingOwner] = useState(false)

	useEffect(() => {
		setOwnerNameInput(status.deviceState?.ownerName ?? "")
	}, [status.deviceState?.ownerName])

	const iconColor = resolvedTheme === "dark" ? "#fafafa" : "#0a0a0a"
	const mutedIconColor = resolvedTheme === "dark" ? "#a1a1aa" : "#71717a"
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

	const handleSyncNow = async () => {
		try {
			const count = await coordinator.syncNow()
			toast.success(count > 0 ? `Sincronização concluída (${count} alterações).` : "Tudo já está sincronizado.")
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Erro ao sincronizar.")
		}
	}

	const handleLeaveGroup = async () => {
		setIsLeaving(true)
		try {
			await coordinator.leaveGroup()
			toast.success("Você saiu do grupo de sincronização.")
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Erro ao sair do grupo de sincronização.")
		} finally {
			setIsLeaveDialogOpen(false)
			setIsLeaving(false)
		}
	}

	return (
		<>
			<Card>
				<CardHeader>
					<View className="flex-row items-center gap-2">
						<Wifi size={16} color={iconColor} />
						<CardTitle>Sincronização na Rede Local</CardTitle>
					</View>
					<CardDescription>
						Sincronize N dispositivos diretamente via Wi-Fi/LAN, sem passar pela internet.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<View className="gap-3">
						<View className="gap-2 rounded-md border border-border p-3">
							<View className="flex-row items-center gap-1.5">
								<User size={14} color={mutedIconColor} />
								<Text className="text-sm font-medium text-foreground">
									Seu nome padrão nas transações
								</Text>
							</View>
							<Text className="text-xs text-muted-foreground">
								Novas transações e recorrências criadas neste aparelho já virão preenchidas com este
								nome.
							</Text>
							<View className="flex-row gap-2">
								<TextInput
									className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
									placeholder="Ex.: Jessica"
									placeholderTextColor="#71717a"
									value={ownerNameInput}
									onChangeText={setOwnerNameInput}
								/>
								<Button
									variant="outline"
									disabled={isSavingOwner}
									onPress={() => void handleSaveOwnerName()}
								>
									<Text className="text-sm font-medium text-foreground">Salvar</Text>
								</Button>
							</View>
						</View>

						<View className="flex-row gap-2">
							<Button className="flex-1" onPress={() => setIsPairingOpen(true)}>
								<Plus size={16} color={resolvedTheme === "dark" ? "#0a0a0a" : "#fafafa"} />
								<Text className="text-sm font-medium text-primary-foreground">Parear dispositivo</Text>
							</Button>
							{status.peers.length > 0 && (
								<Button
									variant="outline"
									className="flex-1"
									disabled={status.isSyncing}
									onPress={() => void handleSyncNow()}
								>
									<RefreshCw size={16} color={iconColor} />
									<Text className="text-sm font-medium text-foreground">Sincronizar</Text>
								</Button>
							)}
						</View>

						{status.peers.length === 0 ? (
							<Text className="py-2 text-center text-xs text-muted-foreground">
								Nenhum dispositivo pareado ainda.
							</Text>
						) : (
							<View className="gap-2">
								{status.peers.map((peer) => {
									const isOnline = status.onlinePeerIds.includes(peer.deviceId)
									const Icon = peer.platform === "mobile" ? Smartphone : Laptop
									return (
										<View
											key={peer.deviceId}
											className="flex-row items-center justify-between rounded-md border border-border px-3 py-2"
										>
											<View className="flex-row items-center gap-2.5">
												<Icon size={16} color={mutedIconColor} />
												<View>
													<Text className="text-sm font-medium text-foreground">
														{peer.deviceName} {isOnline ? "• Na rede" : ""}
													</Text>
													<Text className="text-xs text-muted-foreground">
														{peer.lastSeenAt
															? `Visto ${dayjs(peer.lastSeenAt).fromNow()}`
															: "Ainda não sincronizado"}
													</Text>
												</View>
											</View>
											<Pressable
												onPress={() => void coordinator.removePeer(peer.deviceId)}
												accessibilityLabel={`Remover ${peer.deviceName}`}
											>
												<Trash2 size={16} color={mutedIconColor} />
											</Pressable>
										</View>
									)
								})}
							</View>
						)}

						{isPaired && (
							<View className="mt-1 items-start gap-2 rounded-lg border border-destructive/40 p-4">
								<Text className="text-sm font-medium text-foreground">
									Sair do grupo de sincronização
								</Text>
								<Text className="text-xs text-muted-foreground">
									Desconecta este aparelho de todos os dispositivos do grupo e apaga a chave de
									sincronização local. Seus dados financeiros locais não são removidos.
								</Text>
								<Button variant="destructive" onPress={() => setIsLeaveDialogOpen(true)}>
									<Text className="text-sm font-medium text-white">
										Sair do grupo de sincronização
									</Text>
								</Button>
							</View>
						)}
					</View>
				</CardContent>
			</Card>

			<PairingModal open={isPairingOpen} onOpenChange={setIsPairingOpen} />

			<ConfirmDialog
				open={isLeaveDialogOpen}
				onOpenChange={setIsLeaveDialogOpen}
				title="Sair do grupo de sincronização?"
				description="Este dispositivo deixará de sincronizar com todos os aparelhos pareados e a chave do grupo será apagada localmente. Seus dados financeiros locais não serão removidos."
				confirmLabel="Sair do grupo"
				cancelLabel="Cancelar"
				variant="destructive"
				isLoading={isLeaving}
				onConfirm={handleLeaveGroup}
			/>
		</>
	)
}
