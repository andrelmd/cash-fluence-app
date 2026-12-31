import { SyncPlatform } from "../constants/sync.constants"

export class SyncPeer {
	deviceId: string
	deviceName: string
	platform: SyncPlatform
	lastSyncedHlc: string
	lastReceivedHlc: string
	lastSeenAt: string | null
	lastHost: string | null
	lastPort: number | null
	pairedAt: string
	revoked: boolean

	constructor({
		deviceId,
		deviceName,
		platform,
		lastSyncedHlc = "",
		lastReceivedHlc = "",
		lastSeenAt = null,
		lastHost = null,
		lastPort = null,
		pairedAt,
		revoked = false,
	}: {
		deviceId: string
		deviceName: string
		platform: SyncPlatform
		lastSyncedHlc?: string
		lastReceivedHlc?: string
		lastSeenAt?: string | null
		lastHost?: string | null
		lastPort?: number | null
		pairedAt: string
		revoked?: boolean
	}) {
		this.deviceId = deviceId
		this.deviceName = deviceName
		this.platform = platform
		this.lastSyncedHlc = lastSyncedHlc
		this.lastReceivedHlc = lastReceivedHlc
		this.lastSeenAt = lastSeenAt
		this.lastHost = lastHost
		this.lastPort = lastPort
		this.pairedAt = pairedAt
		this.revoked = revoked
	}
}
