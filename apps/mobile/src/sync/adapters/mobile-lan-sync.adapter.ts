import {
	IncomingSyncRequestHandler,
	LanSyncStartOptions,
	LanSyncTransport,
	LanSyncTxtUpdate,
	LocalSyncAddress,
	OutgoingSyncResponse,
	PeerDiscoveredListener,
	PeerLostListener,
} from "@cash-fluence/core"
import { EventSubscription, LanSyncNativeModule } from "../../../modules/lan-sync-native"

export class MobileLanSyncAdapter implements LanSyncTransport {
	private incomingHandler: IncomingSyncRequestHandler | null = null
	private peerDiscoveredListeners = new Set<PeerDiscoveredListener>()
	private peerLostListeners = new Set<PeerLostListener>()
	private subscriptions: EventSubscription[] = []
	private isListening = false

	async start(options: LanSyncStartOptions): Promise<LocalSyncAddress> {
		if (!LanSyncNativeModule) {
			throw new Error("Módulo nativo de sincronização LAN não está disponível nesta build.")
		}
		this.ensureSubscriptions()
		return LanSyncNativeModule.start(options)
	}

	async stop(): Promise<void> {
		for (const sub of this.subscriptions) {
			sub.remove()
		}
		this.subscriptions = []
		this.isListening = false
		if (LanSyncNativeModule) {
			await LanSyncNativeModule.stop()
		}
	}

	async updateTxtRecords(update: LanSyncTxtUpdate): Promise<void> {
		if (!LanSyncNativeModule) return
		await LanSyncNativeModule.updateTxtRecords(update)
	}

	async getLocalAddress(): Promise<LocalSyncAddress | null> {
		if (!LanSyncNativeModule) return null
		return LanSyncNativeModule.getLocalAddress()
	}

	async sendRequest(host: string, port: number, path: string, body: string): Promise<OutgoingSyncResponse> {
		if (!LanSyncNativeModule) {
			throw new Error("Módulo nativo de sincronização LAN não está disponível nesta build.")
		}
		return LanSyncNativeModule.sendRequest(host, port, path, body)
	}

	setIncomingRequestHandler(handler: IncomingSyncRequestHandler | null): void {
		this.incomingHandler = handler
	}

	onPeerDiscovered(listener: PeerDiscoveredListener): () => void {
		this.peerDiscoveredListeners.add(listener)
		return () => {
			this.peerDiscoveredListeners.delete(listener)
		}
	}

	onPeerLost(listener: PeerLostListener): () => void {
		this.peerLostListeners.add(listener)
		return () => {
			this.peerLostListeners.delete(listener)
		}
	}

	private ensureSubscriptions(): void {
		if (this.isListening || !LanSyncNativeModule) return

		const discoveredSub = LanSyncNativeModule.addListener("onPeerDiscovered", (peer) => {
			for (const listener of this.peerDiscoveredListeners) {
				listener(peer)
			}
		})

		const lostSub = LanSyncNativeModule.addListener("onPeerLost", (event) => {
			for (const listener of this.peerLostListeners) {
				listener(event.deviceId)
			}
		})

		const incomingSub = LanSyncNativeModule.addListener("onIncomingRequest", async (request) => {
			let response: OutgoingSyncResponse
			if (!this.incomingHandler) {
				response = { status: 503, body: JSON.stringify({ error: "Sincronização indisponível." }) }
			} else {
				try {
					response = await this.incomingHandler(request)
				} catch (error) {
					const message = error instanceof Error ? error.message : "Erro ao processar sincronização."
					response = { status: 500, body: JSON.stringify({ error: message }) }
				}
			}

			await LanSyncNativeModule?.respondRequest(request.requestId, response.status, response.body)
		})

		this.subscriptions = [discoveredSub, lostSub, incomingSub]
		this.isListening = true
	}
}
