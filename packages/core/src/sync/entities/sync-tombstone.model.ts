import { SyncEntityType } from "../constants/sync.constants"

export class SyncTombstone {
	entityType: SyncEntityType
	syncId: string
	deletedAtHlc: string

	constructor({
		entityType,
		syncId,
		deletedAtHlc,
	}: {
		entityType: SyncEntityType
		syncId: string
		deletedAtHlc: string
	}) {
		this.entityType = entityType
		this.syncId = syncId
		this.deletedAtHlc = deletedAtHlc
	}
}
