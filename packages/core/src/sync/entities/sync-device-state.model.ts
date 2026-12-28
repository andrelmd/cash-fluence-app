export class SyncDeviceState {
	id: number
	deviceId: string
	deviceName: string
	ownerName: string | null
	syncGroupId: string | null
	groupSecretB64: string | null
	lastHlc: string
	autoSyncEnabled: boolean

	constructor({
		id = 1,
		deviceId,
		deviceName,
		ownerName = null,
		syncGroupId = null,
		groupSecretB64 = null,
		lastHlc = "",
		autoSyncEnabled = true,
	}: {
		id?: number
		deviceId: string
		deviceName: string
		ownerName?: string | null
		syncGroupId?: string | null
		groupSecretB64?: string | null
		lastHlc?: string
		autoSyncEnabled?: boolean
	}) {
		this.id = id
		this.deviceId = deviceId
		this.deviceName = deviceName
		this.ownerName = ownerName?.trim() || null
		this.syncGroupId = syncGroupId
		this.groupSecretB64 = groupSecretB64
		this.lastHlc = lastHlc
		this.autoSyncEnabled = autoSyncEnabled
	}
}
