import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { SyncDeviceState } from "./sync-device-state.model"

interface SyncDeviceStateRow {
	id: number
	deviceId: string
	deviceName: string
	ownerName: string | null
	syncGroupId: string | null
	groupSecretB64: string | null
	lastHlc: string
	autoSyncEnabled: number | boolean
}

export class SyncStateRepository {
	constructor(private readonly source: DatabaseExecutor) {}

	async get(): Promise<SyncDeviceState | null> {
		const row = await this.source.findOne<SyncDeviceStateRow>({
			table: Tables.SYNC_DEVICE_STATE,
			where: { id: 1 },
		})

		if (!row) return null

		return new SyncDeviceState({
			id: row.id,
			deviceId: row.deviceId,
			deviceName: row.deviceName,
			ownerName: row.ownerName ?? null,
			syncGroupId: row.syncGroupId ?? null,
			groupSecretB64: row.groupSecretB64 ?? null,
			lastHlc: row.lastHlc ?? "",
			autoSyncEnabled: Boolean(row.autoSyncEnabled),
		})
	}

	async save(state: SyncDeviceState): Promise<void> {
		await this.source.upsert<SyncDeviceStateRow>({
			table: Tables.SYNC_DEVICE_STATE,
			conflictTarget: ["id"],
			data: {
				id: 1,
				deviceId: state.deviceId,
				deviceName: state.deviceName,
				ownerName: state.ownerName ?? null,
				syncGroupId: state.syncGroupId,
				groupSecretB64: state.groupSecretB64,
				lastHlc: state.lastHlc,
				autoSyncEnabled: state.autoSyncEnabled ? 1 : 0,
			},
		})
	}
}
