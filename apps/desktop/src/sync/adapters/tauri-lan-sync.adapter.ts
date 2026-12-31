import {
	DiscoveredPeer,
	IncomingSyncRequest,
	IncomingSyncRequestHandler,
	LanSyncStartOptions,
	LanSyncTransport,
	LanSyncTxtUpdate,
	LocalSyncAddress,
	OutgoingSyncResponse,
	PeerDiscoveredListener,
	PeerLostListener,
} from "@cash-fluence/core"
import { invoke } from "@tauri-apps/api/core"
import { listen, UnlistenFn } from "@tauri-apps/api/event"

const GLOBAL_UNLISTENERS_KEY = "__cashFluenceLanSyncUnlisteners"

function clearGlobalLanSyncListeners(): void {
	const store = globalThis as Record<string, unknown>
	const previous = store[GLOBAL_UNLISTENERS_KEY]
	if (Array.isArray(previous)) {
		for (const unlisten of previous) {
			if (typeof unlisten === "function") {
				unlisten()
			}
		}
	}
	store[GLOBAL_UNLISTENERS_KEY] = []
}

export class TauriLanSyncAdapter implements LanSyncTransport {
	private incomingHandler: IncomingSyncRequestHandler | null = null
	private peerDiscoveredListeners = new Set<PeerDiscoveredListener>()
	private peerLostListeners = new Set<PeerLostListener>()
	private unlisteners: UnlistenFn[] = []
	private isListening = false

	async start(options: LanSyncStartOptions): Promise<LocalSyncAddress> {
		await this.ensureEventListeners()
		return invoke<LocalSyncAddress>("lan_sync_start", { options })
	}

	async stop(): Promise<void> {
		clearGlobalLanSyncListeners()
		this.unlisteners = []
		this.isListening = false
		await invoke("lan_sync_stop")
	}

	async updateTxtRecords(update: LanSyncTxtUpdate): Promise<void> {
		await invoke("lan_sync_update_txt", { update })
	}

	async getLocalAddress(): Promise<LocalSyncAddress | null> {
		return invoke<LocalSyncAddress | null>("lan_sync_get_local_address")
	}

	async sendRequest(host: string, port: number, path: string, body: string): Promise<OutgoingSyncResponse> {
		return invoke<OutgoingSyncResponse>("lan_sync_send_request", {
			host,
			port,
			path,
			body,
		})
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

	private async ensureEventListeners(): Promise<void> {
		if (this.isListening) return

		clearGlobalLanSyncListeners()

		const unlistenDiscovered = await listen<DiscoveredPeer>("lan-sync://peer-discovered", (event) => {
			for (const listener of this.peerDiscoveredListeners) {
				listener(event.payload)
			}
		})

		const unlistenLost = await listen<string>("lan-sync://peer-lost", (event) => {
			for (const listener of this.peerLostListeners) {
				listener(event.payload)
			}
		})

		const unlistenIncoming = await listen<IncomingSyncRequest>("lan-sync://incoming-request", async (event) => {
			const request = event.payload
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

			await invoke("lan_sync_respond_request", {
				requestId: request.requestId,
				status: response.status,
				body: response.body,
			})
		})

		this.unlisteners = [unlistenDiscovered, unlistenLost, unlistenIncoming]
		;(globalThis as Record<string, unknown>)[GLOBAL_UNLISTENERS_KEY] = this.unlisteners
		this.isListening = true
	}
}
