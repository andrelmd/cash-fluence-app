import { SyncEntityType } from "../../sync/constants/sync.constants"
import { SyncMutationTracker } from "../../sync/interfaces/sync-mutation-tracker.interface"
import { Tables } from "../constants/tables.constants"
import { DatabaseAdapter } from "../interfaces/database-adapter.interface"
import { DatabaseExecutor } from "../interfaces/database-executor.interface"
import { DatabaseService } from "../interfaces/database-service.interface"
import { DeleteOptions } from "../interfaces/delete-options.interface"
import { MutationResult } from "../interfaces/mutation-result.interface"
import { SaveOptions } from "../interfaces/save-options.interface"
import { SelectOptions } from "../interfaces/select-options.interface"
import { SumOptions } from "../interfaces/sum-options.interface"
import { UpdateOptions } from "../interfaces/update-options.interface"
import { UpsertOptions } from "../interfaces/upsert-options.interface"

const SYNCED_TABLE_ENTITY_MAP: Partial<Record<Tables, SyncEntityType>> = {
	[Tables.CATEGORIES]: "category",
	[Tables.PLANNINGS]: "planning",
	[Tables.RECURRENCES]: "recurrence",
	[Tables.TRANSACTIONS]: "transaction",
}

export class DatabaseServiceImpl implements DatabaseService {
	private syncTracker: SyncMutationTracker | null = null

	constructor(private readonly databaseAdapter: DatabaseAdapter) {}

	setSyncTracker(tracker: SyncMutationTracker | null): void {
		this.syncTracker = tracker
	}

	init(): Promise<void> {
		return this.databaseAdapter.init()
	}

	close(): Promise<void> {
		return this.databaseAdapter.close()
	}

	find<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> {
		return this.databaseAdapter.find(options)
	}

	save<TEntity>(entity: SaveOptions<TEntity>): Promise<MutationResult> {
		return this.trackedSave(this.databaseAdapter, entity)
	}

	findOne<TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> {
		return this.databaseAdapter.findOne(options)
	}

	sum<TEntity>(options: SumOptions<TEntity>): Promise<number> {
		return this.databaseAdapter.sum(options)
	}

	delete<TEntity>(options: DeleteOptions<TEntity>): Promise<void> {
		return this.trackedDelete(this.databaseAdapter, options)
	}

	update<TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> {
		return this.trackedUpdate(this.databaseAdapter, options)
	}

	upsert<TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> {
		return this.databaseAdapter.upsert(options)
	}

	runInTransaction<TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>): Promise<TResult> {
		return this.databaseAdapter.runInTransaction((rawTx) => {
			const trackedTx: DatabaseExecutor = {
				find: (opts) => rawTx.find(opts),
				findOne: (opts) => rawTx.findOne(opts),
				sum: (opts) => rawTx.sum(opts),
				upsert: (opts) => rawTx.upsert(opts),
				save: (opts) => this.trackedSave(rawTx, opts),
				update: (opts) => this.trackedUpdate(rawTx, opts),
				delete: (opts) => this.trackedDelete(rawTx, opts),
			}
			return callback(trackedTx)
		})
	}

	private async trackedSave<TEntity>(
		executor: DatabaseExecutor,
		options: SaveOptions<TEntity>
	): Promise<MutationResult> {
		const tracker = this.syncTracker
		const entityType = SYNCED_TABLE_ENTITY_MAP[options.table]
		const data = options.data as Record<string, unknown>

		if (!tracker || !entityType || tracker.isApplyingRemote() || data.updatedAtHlc) {
			return executor.save(options)
		}

		const hlc = await tracker.nextHlc()
		const syncId = typeof data.syncId === "string" && data.syncId ? data.syncId : tracker.generateSyncId()
		const extraFields: Record<string, unknown> = {
			syncId,
			updatedAtHlc: hlc,
		}
		if (options.table === Tables.TRANSACTIONS && data.paymentDate != null && !data.paymentUpdatedAtHlc) {
			extraFields.paymentUpdatedAtHlc = hlc
		}
		const result = await executor.save({
			...options,
			data: {
				...data,
				...extraFields,
			} as unknown as SaveOptions<TEntity>["data"],
		})
		tracker.notifyLocalChange()
		return result
	}

	private async trackedUpdate<TEntity>(
		executor: DatabaseExecutor,
		options: UpdateOptions<TEntity>
	): Promise<MutationResult> {
		const tracker = this.syncTracker
		const entityType = SYNCED_TABLE_ENTITY_MAP[options.table]
		const data = options.data as Record<string, unknown>

		if (!tracker || !entityType || tracker.isApplyingRemote() || data.updatedAtHlc) {
			return executor.update(options)
		}

		const hlc = await tracker.nextHlc()
		const extraFields: Record<string, unknown> = {
			updatedAtHlc: hlc,
		}

		if (options.table === Tables.TRANSACTIONS && "paymentDate" in data && !data.paymentUpdatedAtHlc) {
			const existing = await executor.findOne<{ paymentDate?: unknown }>({
				table: Tables.TRANSACTIONS,
				where: options.where as SelectOptions<{ paymentDate?: unknown }>["where"],
			})
			const prevIso = normalizeComparableDate(existing?.paymentDate)
			const nextIso = normalizeComparableDate(data.paymentDate)
			if (prevIso !== nextIso) {
				extraFields.paymentUpdatedAtHlc = hlc
			}
		}

		const result = await executor.update({
			...options,
			data: {
				...data,
				...extraFields,
			} as unknown as UpdateOptions<TEntity>["data"],
		})
		tracker.notifyLocalChange()
		return result
	}

	private async trackedDelete<TEntity>(executor: DatabaseExecutor, options: DeleteOptions<TEntity>): Promise<void> {
		const tracker = this.syncTracker
		const entityType = SYNCED_TABLE_ENTITY_MAP[options.table]

		if (!tracker || !entityType || tracker.isApplyingRemote()) {
			return executor.delete(options)
		}

		const rows = await executor.find<{ syncId?: string | null }>({
			table: options.table,
			where: options.where as SelectOptions<{ syncId?: string | null }>["where"],
		})

		const syncIds = rows
			.map((row) => row.syncId)
			.filter((syncId): syncId is string => typeof syncId === "string" && syncId.length > 0)

		if (syncIds.length > 0) {
			const hlc = await tracker.nextHlc()
			for (const syncId of syncIds) {
				await executor.upsert({
					table: Tables.SYNC_TOMBSTONES,
					conflictTarget: ["entityType", "syncId"],
					data: {
						entityType,
						syncId,
						deletedAtHlc: hlc,
					},
				})
			}
		}

		await executor.delete(options)
		tracker.notifyLocalChange()
	}
}

function normalizeComparableDate(value: unknown): string | null {
	if (value == null) return null
	if (typeof value === "string") return value
	if (value instanceof Date) return value.toISOString()
	if (typeof value === "object" && "toISOString" in value && typeof value.toISOString === "function") {
		return String(value.toISOString())
	}
	return String(value)
}
