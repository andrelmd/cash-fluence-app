import { SyncPlatform } from "../constants/sync.constants"

export interface DiscoveredPeer {
	deviceId: string
	deviceName: string
	platform: SyncPlatform
	host: string
	port: number
	groupHash: string
	pairingActive: boolean
	hlc: string
}

export interface LocalSyncAddress {
	host: string
	port: number
}

export interface IncomingSyncRequest {
	requestId: string
	path: string
	body: string
}

export interface OutgoingSyncResponse {
	status: number
	body: string
}

export interface LanSyncStartOptions {
	deviceId: string
	deviceName: string
	platform: SyncPlatform
	groupHash: string
	pairingActive: boolean
	hlc: string
}

export interface LanSyncTxtUpdate {
	groupHash: string
	pairingActive: boolean
	hlc: string
}

export type IncomingSyncRequestHandler = (request: IncomingSyncRequest) => Promise<OutgoingSyncResponse>
export type PeerDiscoveredListener = (peer: DiscoveredPeer) => void
export type PeerLostListener = (deviceId: string) => void

export interface LanSyncTransport {
	start(options: LanSyncStartOptions): Promise<LocalSyncAddress>
	stop(): Promise<void>
	updateTxtRecords(update: LanSyncTxtUpdate): Promise<void>
	getLocalAddress(): Promise<LocalSyncAddress | null>
	sendRequest(host: string, port: number, path: string, body: string): Promise<OutgoingSyncResponse>
	setIncomingRequestHandler(handler: IncomingSyncRequestHandler | null): void
	onPeerDiscovered(listener: PeerDiscoveredListener): () => void
	onPeerLost(listener: PeerLostListener): () => void
}
