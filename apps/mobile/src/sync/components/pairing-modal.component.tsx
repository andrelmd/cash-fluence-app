import { parsePairingQrUri } from "@cash-fluence/core"
import { useSync } from "@cash-fluence/core/react"
import { CameraView, useCameraPermissions } from "expo-camera"
import { QrCode, X } from "lucide-react-native"
import { useEffect, useRef, useState } from "react"
import { ActivityIndicator, Modal, Pressable, Text, TextInput, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { toast } from "sonner-native"
import { Button } from "../../components/ui/button.component"
import { useTheme } from "../../contexts/theme.context"
import { QrCodeNative } from "./qr-code-native.component"

const SCAN_COOLDOWN_MS = 3_000

export interface PairingModalProps {
	open: boolean
	onOpenChange: (open: boolean) => void
}

export const PairingModal = ({ open, onOpenChange }: PairingModalProps) => {
	const { coordinator, status } = useSync()
	const { resolvedTheme } = useTheme()
	const insets = useSafeAreaInsets()
	const [permission, requestPermission] = useCameraPermissions()
	const [activeTab, setActiveTab] = useState<"scan" | "show" | "manual">("scan")
	const [isPairing, setIsPairing] = useState(false)
	const [isStartingSession, setIsStartingSession] = useState(false)
	const [pairingError, setPairingError] = useState<string | null>(null)
	const [hostInput, setHostInput] = useState("")
	const [portInput, setPortInput] = useState("")
	const [sessionIdInput, setSessionIdInput] = useState("")
	const [pinInput, setPinInput] = useState("")
	const [isScanCoolingDown, setIsScanCoolingDown] = useState(false)
	const scannedRef = useRef(false)
	const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const openedAtRef = useRef<number>(0)
	const sessionStartedRef = useRef(false)

	const iconColor = resolvedTheme === "dark" ? "#fafafa" : "#0a0a0a"
	const session = status.activePairingSession

	useEffect(() => {
		if (!open) {
			void coordinator.cancelPairingSession()
			if (cooldownTimerRef.current) {
				clearTimeout(cooldownTimerRef.current)
				cooldownTimerRef.current = null
			}
			scannedRef.current = false
			sessionStartedRef.current = false
			openedAtRef.current = 0
			setPairingError(null)
			setIsPairing(false)
			setIsScanCoolingDown(false)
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
					setPairingError(error instanceof Error ? error.message : "Erro ao iniciar sessão.")
				})
				.finally(() => setIsStartingSession(false))
		}
	}, [open, activeTab, coordinator])

	useEffect(() => {
		if (!open || !status.lastPairedEvent || openedAtRef.current === 0) return
		if (status.lastPairedEvent.at >= openedAtRef.current) {
			toast.success(`Dispositivo "${status.lastPairedEvent.deviceName}" pareado!`)
			onOpenChange(false)
		}
	}, [open, status.lastPairedEvent, onOpenChange])

	const handleResetScan = () => {
		scannedRef.current = false
		setPairingError(null)
	}

	const handleBarcodeScanned = async (data: string) => {
		if (scannedRef.current || isPairing || isScanCoolingDown) return
		scannedRef.current = true
		setIsScanCoolingDown(true)
		setPairingError(null)

		const parsed = parsePairingQrUri(data)
		if (!parsed) {
			setPairingError("QR Code inválido. Escaneie o QR Code exibido no Cash Fluence.")
			cooldownTimerRef.current = setTimeout(() => {
				setIsScanCoolingDown(false)
			}, SCAN_COOLDOWN_MS)
			return
		}

		setIsPairing(true)
		try {
			const peer = await coordinator.pairWithHost({
				host: parsed.host,
				port: parsed.port,
				sessionId: parsed.sessionId,
				pin: parsed.pin,
				hostDeviceId: parsed.deviceId,
				hostDeviceName: parsed.deviceName,
			})
			toast.success(`Dispositivo "${peer.deviceName}" pareado!`)
			onOpenChange(false)
		} catch (error) {
			const message = error instanceof Error ? error.message : "Falha ao parear."
			setPairingError(`Não foi possível conectar a ${parsed.host}:${parsed.port} — ${message}`)
			cooldownTimerRef.current = setTimeout(() => {
				setIsScanCoolingDown(false)
			}, SCAN_COOLDOWN_MS)
		} finally {
			setIsPairing(false)
		}
	}

	const handleManualPair = async () => {
		const port = Number.parseInt(portInput.trim(), 10)
		const pin = pinInput.replace(/\D/g, "")
		if (!hostInput.trim() || !Number.isInteger(port) || port <= 0 || !sessionIdInput.trim() || pin.length !== 6) {
			setPairingError("Preencha IP, porta, ID da sessão e código de 6 dígitos.")
			return
		}

		setPairingError(null)
		setIsPairing(true)
		try {
			const peer = await coordinator.pairWithHost({
				host: hostInput.trim(),
				port,
				sessionId: sessionIdInput.trim(),
				pin,
			})
			toast.success(`Dispositivo "${peer.deviceName}" pareado!`)
			onOpenChange(false)
		} catch (error) {
			setPairingError(error instanceof Error ? error.message : "Falha ao parear.")
		} finally {
			setIsPairing(false)
		}
	}

	return (
		<Modal
			visible={open}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={() => onOpenChange(false)}
		>
			<View
				className="flex-1 bg-background px-4"
				style={{ paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16) }}
			>
				<View className="mb-4 flex-row items-center justify-between">
					<View className="flex-row items-center gap-2">
						<QrCode size={20} color={iconColor} />
						<Text className="text-lg font-semibold text-foreground">Parear dispositivo</Text>
					</View>
					<Pressable onPress={() => onOpenChange(false)} accessibilityLabel="Fechar">
						<X size={22} color={iconColor} />
					</Pressable>
				</View>

				<View className="mb-4 flex-row gap-2">
					{(["scan", "show", "manual"] as const).map((tab) => (
						<Button
							key={tab}
							size="sm"
							variant={activeTab === tab ? "default" : "outline"}
							className="flex-1"
							onPress={() => {
								setPairingError(null)
								scannedRef.current = false
								setActiveTab(tab)
							}}
						>
							<Text
								className={
									activeTab === tab
										? "text-xs font-medium text-primary-foreground"
										: "text-xs font-medium text-foreground"
								}
							>
								{tab === "scan" ? "Escanear QR" : tab === "show" ? "Mostrar código" : "Manual"}
							</Text>
						</Button>
					))}
				</View>

				{pairingError && (
					<View className="mb-3 gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3">
						<Text className="text-xs text-destructive">{pairingError}</Text>
						{activeTab === "scan" && (
							<Button size="sm" variant="outline" onPress={handleResetScan}>
								<Text className="text-xs font-medium text-foreground">Tentar novamente</Text>
							</Button>
						)}
					</View>
				)}

				{activeTab === "scan" && (
					<View className="flex-1 items-center justify-center">
						{!permission?.granted ? (
							<View className="items-center gap-3 px-6">
								<Text className="text-center text-sm text-muted-foreground">
									Precisamos de acesso à câmera para escanear o QR Code de pareamento.
								</Text>
								<Button onPress={() => void requestPermission()}>
									<Text className="text-sm font-medium text-primary-foreground">Permitir câmera</Text>
								</Button>
							</View>
						) : (
							<View className="relative h-72 w-full overflow-hidden rounded-xl border border-border bg-black">
								{!isPairing && !isScanCoolingDown ? (
									<CameraView
										style={{ flex: 1 }}
										barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
										onBarcodeScanned={
											pairingError ? undefined : ({ data }) => void handleBarcodeScanned(data)
										}
									/>
								) : (
									<View className="flex-1 items-center justify-center gap-2 bg-black/80">
										<ActivityIndicator size="large" color="#ffffff" />
										<Text className="text-sm font-medium text-white">
											{isPairing ? "Conectando ao dispositivo..." : "Aguarde um instante..."}
										</Text>
									</View>
								)}
							</View>
						)}
					</View>
				)}

				{activeTab === "show" && (
					<View className="flex-1 items-center justify-center gap-4">
						{isStartingSession && <ActivityIndicator />}
						{!isStartingSession && session && (
							<>
								{session.qrPayload ? (
									<View className="rounded-xl bg-white p-3">
										<QrCodeNative value={session.qrPayload} size={200} />
									</View>
								) : null}
								<Text className="text-xs text-muted-foreground">Código de pareamento</Text>
								<Text className="font-mono text-3xl font-bold tracking-widest text-foreground">
									{session.formattedPin}
								</Text>
								{session.address && (
									<Text className="font-mono text-xs text-muted-foreground">
										{session.address.host}:{session.address.port}
									</Text>
								)}
							</>
						)}
					</View>
				)}

				{activeTab === "manual" && (
					<View className="gap-3">
						<TextInput
							className="rounded-md border border-border bg-card px-3 py-2 text-foreground"
							placeholder="IP do dispositivo (ex: 192.168.1.10)"
							placeholderTextColor="#71717a"
							value={hostInput}
							onChangeText={setHostInput}
						/>
						<TextInput
							className="rounded-md border border-border bg-card px-3 py-2 text-foreground"
							placeholder="Porta (ex: 45123)"
							placeholderTextColor="#71717a"
							keyboardType="number-pad"
							value={portInput}
							onChangeText={setPortInput}
						/>
						<TextInput
							className="rounded-md border border-border bg-card px-3 py-2 text-foreground"
							placeholder="ID da sessão"
							placeholderTextColor="#71717a"
							value={sessionIdInput}
							onChangeText={setSessionIdInput}
						/>
						<TextInput
							className="rounded-md border border-border bg-card px-3 py-2 font-mono tracking-widest text-foreground"
							placeholder="Código de 6 dígitos"
							placeholderTextColor="#71717a"
							keyboardType="number-pad"
							value={pinInput}
							onChangeText={setPinInput}
						/>
						<Button disabled={isPairing} onPress={() => void handleManualPair()}>
							<Text className="text-sm font-medium text-primary-foreground">
								{isPairing ? "Pareando..." : "Parear agora"}
							</Text>
						</Button>
					</View>
				)}
			</View>
		</Modal>
	)
}
