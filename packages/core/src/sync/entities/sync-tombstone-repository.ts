import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { GreaterThan } from "../../database/operators/query-operators.helper"
import { SyncEntityType } from "../constants/sync.constants"
import { compareHlc } from "../helpers/hlc-clock.helper"
import { SyncTombstone } from "./sync-tombstone.model"

interface SyncTombstoneRow {
	entityType: SyncEntityType
	syncId: string
	deletedAtHlc: string
}

export class SyncTombstoneRepository {
	constructor(private readonly source: DatabaseExecutor) {}

	async getSince(sinceHlc: string): Promise<SyncTombstone[]> {
		const rows = sinceHlc
			? await this.source.find<SyncTombstoneRow>({
					table: Tables.SYNC_TOMBSTONES,
					where: { deletedAtHlc: GreaterThan(sinceHlc) },
					orderBy: { deletedAtHlc: "asc" },
				})
			: await this.source.find<SyncTombstoneRow>({
					table: Tables.SYNC_TOMBSTONES,
					orderBy: { deletedAtHlc: "asc" },
				})

		return rows.map(
			(row) =>
				new SyncTombstone({
					entityType: row.entityType,
					syncId: row.syncId,
					deletedAtHlc: row.deletedAtHlc,
				})
		)
	}

	async getOne(entityType: SyncEntityType, syncId: string): Promise<SyncTombstone | null> {
		const row = await this.source.findOne<SyncTombstoneRow>({
			table: Tables.SYNC_TOMBSTONES,
			where: { entityType, syncId },
		})

		if (!row) return null

		return new SyncTombstone({
			entityType: row.entityType,
			syncId: row.syncId,
			deletedAtHlc: row.deletedAtHlc,
		})
	}

	async record(tombstone: SyncTombstone): Promise<void> {
		const existing = await this.getOne(tombstone.entityType, tombstone.syncId)
		if (existing && compareHlc(existing.deletedAtHlc, tombstone.deletedAtHlc) >= 0) {
			return
		}

		await this.source.upsert<SyncTombstoneRow>({
			table: Tables.SYNC_TOMBSTONES,
			conflictTarget: ["entityType", "syncId"],
			data: {
				entityType: tombstone.entityType,
				syncId: tombstone.syncId,
				deletedAtHlc: tombstone.deletedAtHlc,
			},
		})
	}

	async remove(entityType: SyncEntityType, syncId: string): Promise<void> {
		await this.source.delete({
			table: Tables.SYNC_TOMBSTONES,
			where: { entityType, syncId },
		})
	}
}
