import { requireOptionalNativeModule } from "expo-modules-core"
import type {
	DiscoveredPeer,
	IncomingSyncRequest,
	LanSyncStartOptions,
	LanSyncTxtUpdate,
	LocalSyncAddress,
	OutgoingSyncResponse,
} from "@cash-fluence/core"

export interface EventSubscription {
	remove(): void
}

interface NativeLanSyncModuleShape {
	start(options: LanSyncStartOptions): Promise<LocalSyncAddress>
	stop(): Promise<void>
	updateTxtRecords(update: LanSyncTxtUpdate): Promise<void>
	getLocalAddress(): Promise<LocalSyncAddress | null>
	sendRequest(host: string, port: number, path: string, body: string): Promise<OutgoingSyncResponse>
	respondRequest(requestId: string, status: number, body: string): Promise<void>
	addListener(eventName: "onPeerDiscovered", listener: (peer: DiscoveredPeer) => void): EventSubscription
	addListener(eventName: "onPeerLost", listener: (event: { deviceId: string }) => void): EventSubscription
	addListener(eventName: "onIncomingRequest", listener: (request: IncomingSyncRequest) => void): EventSubscription
}

export const LanSyncNativeModule = requireOptionalNativeModule<NativeLanSyncModuleShape>("LanSyncNative")
