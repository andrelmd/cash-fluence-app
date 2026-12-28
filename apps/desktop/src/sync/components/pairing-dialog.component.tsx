import { DiscoveredPeer } from "@cash-fluence/core"
import { useSync } from "@cash-fluence/core/react"
import { Loader2, QrCode, Wifi } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "../../components/ui/button.component"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "../../components/ui/dialog.component"
import { Input } from "../../components/ui/input.component"
import { Label } from "../../components/ui/label.component"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs.component"
import { QrCodeSvg } from "./qr-code-svg.component"

export interface PairingDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
}

export const PairingDialog = ({ open, onOpenChange }: PairingDialogProps) => {
	const { coordinator, status } = useSync()
	const [activeTab, setActiveTab] = useState<"show" | "connect">("show")
	const [isStartingSession, setIsStartingSession] = useState(false)
	const [isPairing, setIsPairing] = useState(false)
	const [selectedCandidate, setSelectedCandidate] = useState<DiscoveredPeer | null>(null)
	const [pinInput, setPinInput] = useState("")
	const [manualHost, setManualHost] = useState("")
	const [manualPort, setManualPort] = useState("")
	const [manualSessionId, setManualSessionId] = useState("")
	const [remainingSeconds, setRemainingSeconds] = useState(0)
	const openedAtRef = useRef<number>(0)
	const sessionStartedRef = useRef(false)

	const session = status.activePairingSession

	useEffect(() => {
		if (!open) {
			void coordinator.cancelPairingSession()
			setPinInput("")
			setSelectedCandidate(null)
			sessionStartedRef.current = false
			openedAtRef.current = 0
			return
		}

		if (openedAtRef.current === 0) {
			openedAtRef.current = Date.now()
		}

		if (activeTab === "show" && !sessionStartedRef.current) {
			sessionStartedRef.current = true
			setIsStartingSession(true)
			void coordinator
				.startPairingSession()
				.catch((error) => {
					sessionStartedRef.current = false
					toast.error(error instanceof Error ? error.message : "Erro ao iniciar sessão de pareamento.")
				})
				.finally(() => {
					setIsStartingSession(false)
				})
		}
	}, [open, activeTab, coordinator])

	useEffect(() => {
		if (!open || !status.lastPairedEvent || openedAtRef.current === 0) return
		if (status.lastPairedEvent.at >= openedAtRef.current) {
			toast.success(`Dispositivo "${status.lastPairedEvent.deviceName}" pareado com sucesso!`)
			onOpenChange(false)
		}
	}, [open, status.lastPairedEvent, onOpenChange])

	useEffect(() => {
		if (!session) {
			setRemainingSeconds(0)
			return
		}

		const update = () => {
			const diff = Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000))
			setRemainingSeconds(diff)
		}
		update()
		const timer = setInterval(update, 1000)
		return () => clearInterval(timer)
	}, [session])

	const handleConnect = async () => {
		const normalizedPin = pinInput.replace(/\D/g, "")
		if (normalizedPin.length !== 6) {
			toast.error("Informe o código de 6 dígitos.")
			return
		}

		const host = selectedCandidate?.host ?? manualHost.trim()
		const port = selectedCandidate?.port ?? Number.parseInt(manualPort.trim(), 10)
		const sessionId = manualSessionId.trim()

		if (!host || !Number.isInteger(port) || port <= 0) {
			toast.error("Selecione um dispositivo na rede ou informe IP e porta válidos.")
			return
		}

		if (!sessionId) {
			toast.error("Informe o ID da sessão exibido no outro dispositivo.")
			return
		}

		setIsPairing(true)
		try {
			const peer = await coordinator.pairWithHost({
				host,
				port,
				sessionId,
				pin: normalizedPin,
				hostDeviceId: selectedCandidate?.deviceId,
				hostDeviceName: selectedCandidate?.deviceName,
				hostPlatform: selectedCandidate?.platform,
			})
			toast.success(`Dispositivo "${peer.deviceName}" pareado com sucesso!`)
			onOpenChange(false)
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Falha ao parear dispositivo.")
		} finally {
			setIsPairing(false)
		}
	}

	const formatCountdown = (seconds: number) => {
		const mins = Math.floor(seconds / 60)
		const secs = seconds % 60
		return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<QrCode className="h-5 w-5" />
						Parear dispositivo na rede local
					</DialogTitle>
					<DialogDescription>
						Ambos os dispositivos precisam estar conectados ao mesmo Wi-Fi.
					</DialogDescription>
				</DialogHeader>

				<Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "show" | "connect")}>
					<TabsList className="grid w-full grid-cols-2">
						<TabsTrigger value="show">Mostrar código</TabsTrigger>
						<TabsTrigger value="connect">Conectar a dispositivo</TabsTrigger>
					</TabsList>

					<TabsContent value="show" className="mt-4 flex flex-col items-center gap-4">
						{isStartingSession && (
							<div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
								<Loader2 className="h-4 w-4 animate-spin" />
								Preparando sessão segura...
							</div>
						)}

						{!isStartingSession && session && (
							<>
								{session.qrPayload && <QrCodeSvg value={session.qrPayload} size={192} />}
								<div className="flex flex-col items-center gap-1 text-center">
									<span className="text-xs text-muted-foreground">Código de pareamento</span>
									<span className="font-mono text-3xl font-bold tracking-widest">
										{session.formattedPin}
									</span>
									<span className="text-xs text-muted-foreground">
										Expira em {formatCountdown(remainingSeconds)}
									</span>
								</div>
								<div className="w-full rounded-md border bg-muted/40 p-2 text-center font-mono text-xs text-muted-foreground">
									{session.address
										? `${session.address.host}:${session.address.port}`
										: "Endereço local indisponível"}
									<div className="mt-1 truncate">Sessão: {session.sessionId}</div>
								</div>
							</>
						)}
					</TabsContent>

					<TabsContent value="connect" className="mt-4 flex flex-col gap-3">
						{status.pairingCandidates.length > 0 ? (
							<div className="flex flex-col gap-1.5">
								<Label>Dispositivos em modo de pareamento</Label>
								{status.pairingCandidates.map((candidate) => (
									<button
										key={candidate.deviceId}
										type="button"
										onClick={() => setSelectedCandidate(candidate)}
										className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition-colors ${
											selectedCandidate?.deviceId === candidate.deviceId
												? "border-primary bg-primary/10"
												: "hover:bg-muted/60"
										}`}
									>
										<span className="flex items-center gap-2">
											<Wifi className="h-4 w-4 text-emerald-500" />
											{candidate.deviceName}
										</span>
										<span className="font-mono text-xs text-muted-foreground">
											{candidate.host}:{candidate.port}
										</span>
									</button>
								))}
							</div>
						) : (
							<div className="grid grid-cols-3 gap-2">
								<div className="col-span-2 flex flex-col gap-1">
									<Label htmlFor="sync-manual-host">IP do dispositivo</Label>
									<Input
										id="sync-manual-host"
										placeholder="192.168.1.10"
										value={manualHost}
										onChange={(e) => setManualHost(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1">
									<Label htmlFor="sync-manual-port">Porta</Label>
									<Input
										id="sync-manual-port"
										placeholder="45123"
										value={manualPort}
										onChange={(e) => setManualPort(e.target.value)}
									/>
								</div>
							</div>
						)}

						<div className="flex flex-col gap-1">
							<Label htmlFor="sync-session-id">ID da sessão</Label>
							<Input
								id="sync-session-id"
								placeholder="Cole o ID exibido no outro dispositivo"
								value={manualSessionId}
								onChange={(e) => setManualSessionId(e.target.value)}
							/>
						</div>

						<div className="flex flex-col gap-1">
							<Label htmlFor="sync-pin">Código de 6 dígitos</Label>
							<Input
								id="sync-pin"
								placeholder="123-456"
								value={pinInput}
								onChange={(e) => setPinInput(e.target.value)}
								className="font-mono tracking-widest"
							/>
						</div>

						<Button onClick={handleConnect} disabled={isPairing} className="mt-1 w-full">
							{isPairing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
							Parear agora
						</Button>
					</TabsContent>
				</Tabs>
			</DialogContent>
		</Dialog>
	)
}
