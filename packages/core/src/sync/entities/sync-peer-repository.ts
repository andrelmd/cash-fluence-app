import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { SyncPlatform } from "../constants/sync.constants"
import { SyncPeer } from "./sync-peer.model"

interface SyncPeerRow {
	deviceId: string
	deviceName: string
	platform: SyncPlatform
	lastSyncedHlc: string
	lastReceivedHlc: string
	lastSeenAt: string | Date | { toISOString(): string } | null
	lastHost: string | null
	lastPort: number | null
	pairedAt: string | Date | { toISOString(): string }
	revoked: number | boolean
}

function normalizeIso(value: string | Date | { toISOString(): string } | null | undefined): string | null {
	if (value == null) return null
	if (typeof value === "string") return value
	return value.toISOString()
}

export class SyncPeerRepository {
	constructor(private readonly source: DatabaseExecutor) {}

	async getAll(): Promise<SyncPeer[]> {
		const rows = await this.source.find<SyncPeerRow>({
			table: Tables.SYNC_PEERS,
			orderBy: { pairedAt: "asc" },
		})

		return rows.map((row) => this.toModel(row))
	}

	async getByDeviceId(deviceId: string): Promise<SyncPeer | null> {
		const row = await this.source.findOne<SyncPeerRow>({
			table: Tables.SYNC_PEERS,
			where: { deviceId },
		})

		return row ? this.toModel(row) : null
	}

	async upsert(peer: SyncPeer): Promise<void> {
		await this.source.upsert<SyncPeerRow>({
			table: Tables.SYNC_PEERS,
			conflictTarget: ["deviceId"],
			data: {
				deviceId: peer.deviceId,
				deviceName: peer.deviceName,
				platform: peer.platform,
				lastSyncedHlc: peer.lastSyncedHlc,
				lastReceivedHlc: peer.lastReceivedHlc,
				lastSeenAt: peer.lastSeenAt,
				lastHost: peer.lastHost,
				lastPort: peer.lastPort,
				pairedAt: peer.pairedAt,
				revoked: peer.revoked ? 1 : 0,
			},
		})
	}

	async delete(deviceId: string): Promise<void> {
		await this.source.delete({
			table: Tables.SYNC_PEERS,
			where: { deviceId },
		})
	}

	private toModel(row: SyncPeerRow): SyncPeer {
		return new SyncPeer({
			deviceId: row.deviceId,
			deviceName: row.deviceName,
			platform: row.platform,
			lastSyncedHlc: row.lastSyncedHlc ?? "",
			lastReceivedHlc: row.lastReceivedHlc ?? "",
			lastSeenAt: normalizeIso(row.lastSeenAt),
			lastHost: row.lastHost ?? null,
			lastPort: row.lastPort ?? null,
			pairedAt: normalizeIso(row.pairedAt) ?? new Date(0).toISOString(),
			revoked: Boolean(row.revoked),
		})
	}
}
