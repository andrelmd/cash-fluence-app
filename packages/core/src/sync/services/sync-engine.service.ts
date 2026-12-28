import dayjs, { Dayjs } from "dayjs"
import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { UnitOfWork } from "../../database/interfaces/unit-of-work.interface"
import { GreaterThan } from "../../database/operators/query-operators.helper"
import { BackupTransactionalScope } from "../../services/core-services.interface"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { Color } from "../../types/color.type"
import { IdGenerator } from "../../types/id-generator.type"
import { SyncTombstone } from "../entities/sync-tombstone.model"
import { SyncTombstoneRepository } from "../entities/sync-tombstone-repository"
import { compareHlc } from "../helpers/hlc-clock.helper"
import {
	SyncCategory,
	SyncChangeBatch,
	SyncPlanning,
	SyncRecurrence,
	SyncTombstonePayload,
	SyncTransaction,
} from "../schemas/sync-protocol.schema"

interface CategoryRow {
	id: number
	name: string
	color: Color
	monthlyLimit: number | null
	syncId: string | null
	updatedAtHlc: string
}

interface PlanningRow {
	id: number
	amount: number
	categoryId: number
	month: number
	year: number
	syncId: string | null
	updatedAtHlc: string
}

interface RecurrenceRow {
	id: number
	description: string
	amount: number
	type: TransactionType
	createDate: Dayjs | Date | string
	dueDate: Dayjs | Date | string
	nextExecutionDate: Dayjs | Date | string
	categoryId?: number | null
	createdBy?: string | null
	syncId: string | null
	updatedAtHlc: string
}

interface RecurrenceCategoryRow {
	recurrenceId: number
	categoryId: number
}

interface TransactionRow {
	id: number
	description: string
	amount: number
	type: TransactionType
	createDate: Dayjs | Date | string
	dueDate: Dayjs | Date | string
	paymentDate: Dayjs | Date | string | null
	currentInstallment: number | null
	installments: number | null
	installmentCode: string | null
	paymentMethod: string | null
	createdBy?: string | null
	categoryId?: number | null
	syncId: string | null
	updatedAtHlc: string
	paymentUpdatedAtHlc?: string
}

interface TransactionCategoryRow {
	transactionId: number
	categoryId: number
}

export interface ApplyChangesResult {
	appliedCount: number
	highestHlc: string
}

function toIsoString(value: Dayjs | Date | string): string {
	if (dayjs.isDayjs(value) || value instanceof Date) {
		return value.toISOString()
	}
	return value
}

function toNullableIsoString(value: Dayjs | Date | string | null | undefined): string | null {
	if (value == null) return null
	return toIsoString(value)
}

export class SyncEngine {
	private applyingRemoteDepth = 0

	constructor(
		private readonly executor: DatabaseExecutor,
		private readonly unitOfWork: UnitOfWork<BackupTransactionalScope>,
		private readonly generateId: IdGenerator = () => globalThis.crypto.randomUUID()
	) {}

	isApplyingRemote(): boolean {
		return this.applyingRemoteDepth > 0
	}

	async collectChangesSince(sinceHlc: string, fallbackHlc: string): Promise<SyncChangeBatch> {
		await this.backfillUnstampedRows(fallbackHlc)

		const whereHlc = sinceHlc ? { updatedAtHlc: GreaterThan(sinceHlc) } : undefined
		const tombstoneRepo = new SyncTombstoneRepository(this.executor)

		const [
			allCategories,
			categories,
			plannings,
			recurrences,
			recurrenceCategories,
			transactions,
			transactionCategories,
			tombstones,
		] = await Promise.all([
			this.executor.find<CategoryRow>({ table: Tables.CATEGORIES }),
			this.executor.find<CategoryRow>({ table: Tables.CATEGORIES, where: whereHlc }),
			this.executor.find<PlanningRow>({ table: Tables.PLANNINGS, where: whereHlc }),
			this.executor.find<RecurrenceRow>({ table: Tables.RECURRENCES, where: whereHlc }),
			this.executor.find<RecurrenceCategoryRow>({ table: Tables.RECURRENCE_CATEGORIES }),
			this.executor.find<TransactionRow>({ table: Tables.TRANSACTIONS, where: whereHlc }),
			this.executor.find<TransactionCategoryRow>({ table: Tables.TRANSACTION_CATEGORIES }),
			tombstoneRepo.getSince(sinceHlc),
		])

		const categoryIdToSyncId = new Map<number, string>()
		for (const category of allCategories) {
			const syncId = category.syncId ?? this.generateId()
			categoryIdToSyncId.set(category.id, syncId)
		}

		const syncCategories: SyncCategory[] = categories.map((cat) => ({
			syncId: categoryIdToSyncId.get(cat.id) ?? cat.syncId ?? this.generateId(),
			name: cat.name,
			color: cat.color,
			monthlyLimit: cat.monthlyLimit ?? null,
			updatedAtHlc: cat.updatedAtHlc || fallbackHlc,
		}))

		const syncPlannings: SyncPlanning[] = []
		for (const planning of plannings) {
			const categorySyncId = categoryIdToSyncId.get(planning.categoryId)
			if (!categorySyncId) continue
			syncPlannings.push({
				syncId: planning.syncId ?? this.generateId(),
				amount: planning.amount,
				categorySyncId,
				month: planning.month,
				year: planning.year,
				updatedAtHlc: planning.updatedAtHlc || fallbackHlc,
			})
		}

		const syncRecurrences: SyncRecurrence[] = recurrences.map((rec) => {
			const categorySyncIds = recurrenceCategories
				.filter((link) => link.recurrenceId === rec.id)
				.map((link) => categoryIdToSyncId.get(link.categoryId))
				.filter((id): id is string => Boolean(id))

			return {
				syncId: rec.syncId ?? this.generateId(),
				description: rec.description,
				amount: rec.amount,
				type: rec.type,
				createDate: toIsoString(rec.createDate),
				dueDate: toIsoString(rec.dueDate),
				nextExecutionDate: toIsoString(rec.nextExecutionDate),
				categorySyncIds,
				createdBy: rec.createdBy ?? null,
				updatedAtHlc: rec.updatedAtHlc || fallbackHlc,
			}
		})

		const syncTransactions: SyncTransaction[] = transactions.map((tx) => {
			const categorySyncIds = transactionCategories
				.filter((link) => link.transactionId === tx.id)
				.map((link) => categoryIdToSyncId.get(link.categoryId))
				.filter((id): id is string => Boolean(id))

			return {
				syncId: tx.syncId ?? this.generateId(),
				description: tx.description,
				amount: tx.amount,
				type: tx.type,
				createDate: toIsoString(tx.createDate),
				dueDate: toIsoString(tx.dueDate),
				paymentDate: toNullableIsoString(tx.paymentDate),
				currentInstallment: tx.currentInstallment ?? null,
				installments: tx.installments ?? null,
				installmentCode: tx.installmentCode ?? null,
				paymentMethod: tx.paymentMethod ?? null,
				createdBy: tx.createdBy ?? null,
				categorySyncIds,
				updatedAtHlc: tx.updatedAtHlc || fallbackHlc,
				paymentUpdatedAtHlc: tx.paymentUpdatedAtHlc ?? "",
			}
		})

		const syncTombstones: SyncTombstonePayload[] = tombstones.map((t) => ({
			entityType: t.entityType,
			syncId: t.syncId,
			deletedAtHlc: t.deletedAtHlc,
		}))

		return {
			categories: syncCategories,
			plannings: syncPlannings,
			recurrences: syncRecurrences,
			transactions: syncTransactions,
			tombstones: syncTombstones,
		}
	}

	async applyChanges(batch: SyncChangeBatch): Promise<ApplyChangesResult> {
		let appliedCount = 0
		let highestHlc = ""

		const trackHlc = (hlc: string) => {
			if (compareHlc(hlc, highestHlc) > 0) {
				highestHlc = hlc
			}
		}

		this.applyingRemoteDepth += 1
		try {
			await this.unitOfWork.run(async ({ tx }) => {
				const tombstoneRepo = new SyncTombstoneRepository(tx)

				// 1. Categories
				for (const incoming of batch.categories) {
					trackHlc(incoming.updatedAtHlc)
					const tombstone = await tombstoneRepo.getOne("category", incoming.syncId)
					if (tombstone && compareHlc(tombstone.deletedAtHlc, incoming.updatedAtHlc) >= 0) {
						continue
					}

					const existing = await tx.findOne<CategoryRow>({
						table: Tables.CATEGORIES,
						where: { syncId: incoming.syncId },
					})

					if (existing) {
						if (compareHlc(incoming.updatedAtHlc, existing.updatedAtHlc) <= 0) {
							continue
						}
						await tx.update<CategoryRow>({
							table: Tables.CATEGORIES,
							where: { id: existing.id },
							data: {
								name: incoming.name,
								color: incoming.color as Color,
								monthlyLimit: incoming.monthlyLimit,
								updatedAtHlc: incoming.updatedAtHlc,
							},
						})
					} else {
						await tx.save({
							table: Tables.CATEGORIES,
							data: {
								name: incoming.name,
								color: incoming.color as Color,
								monthlyLimit: incoming.monthlyLimit,
								syncId: incoming.syncId,
								updatedAtHlc: incoming.updatedAtHlc,
							},
						})
					}

					if (tombstone) {
						await tombstoneRepo.remove("category", incoming.syncId)
					}
					appliedCount += 1
				}

				// Build syncId -> local id map for categories
				const allCategories = await tx.find<CategoryRow>({ table: Tables.CATEGORIES })
				const categorySyncToId = new Map<string, number>()
				for (const cat of allCategories) {
					if (cat.syncId) {
						categorySyncToId.set(cat.syncId, cat.id)
					}
				}

				// 2. Plannings
				for (const incoming of batch.plannings) {
					trackHlc(incoming.updatedAtHlc)
					const tombstone = await tombstoneRepo.getOne("planning", incoming.syncId)
					if (tombstone && compareHlc(tombstone.deletedAtHlc, incoming.updatedAtHlc) >= 0) {
						continue
					}

					const localCategoryId = categorySyncToId.get(incoming.categorySyncId)
					if (localCategoryId === undefined) continue

					const existing = await tx.findOne<PlanningRow>({
						table: Tables.PLANNINGS,
						where: { syncId: incoming.syncId },
					})

					if (existing) {
						if (compareHlc(incoming.updatedAtHlc, existing.updatedAtHlc) <= 0) {
							continue
						}
						await tx.update<PlanningRow>({
							table: Tables.PLANNINGS,
							where: { id: existing.id },
							data: {
								amount: incoming.amount,
								categoryId: localCategoryId,
								month: incoming.month,
								year: incoming.year,
								updatedAtHlc: incoming.updatedAtHlc,
							},
						})
					} else {
						await tx.save({
							table: Tables.PLANNINGS,
							data: {
								amount: incoming.amount,
								categoryId: localCategoryId,
								month: incoming.month,
								year: incoming.year,
								syncId: incoming.syncId,
								updatedAtHlc: incoming.updatedAtHlc,
							},
						})
					}

					if (tombstone) {
						await tombstoneRepo.remove("planning", incoming.syncId)
					}
					appliedCount += 1
				}

				// 3. Recurrences + recurrence_categories
				for (const incoming of batch.recurrences) {
					trackHlc(incoming.updatedAtHlc)
					const tombstone = await tombstoneRepo.getOne("recurrence", incoming.syncId)
					if (tombstone && compareHlc(tombstone.deletedAtHlc, incoming.updatedAtHlc) >= 0) {
						continue
					}

					const localCategoryIds = incoming.categorySyncIds
						.map((syncId) => categorySyncToId.get(syncId))
						.filter((id): id is number => id !== undefined)

					const existing = await tx.findOne<RecurrenceRow>({
						table: Tables.RECURRENCES,
						where: { syncId: incoming.syncId },
					})

					let localId: number
					if (existing) {
						if (compareHlc(incoming.updatedAtHlc, existing.updatedAtHlc) <= 0) {
							continue
						}
						await tx.update<RecurrenceRow>({
							table: Tables.RECURRENCES,
							where: { id: existing.id },
							data: {
								description: incoming.description,
								amount: incoming.amount,
								type: incoming.type as TransactionType,
								createDate: dayjs(incoming.createDate),
								dueDate: dayjs(incoming.dueDate),
								nextExecutionDate: dayjs(incoming.nextExecutionDate),
								categoryId: localCategoryIds[0] ?? null,
								createdBy: incoming.createdBy ?? null,
								updatedAtHlc: incoming.updatedAtHlc,
							},
						})
						localId = existing.id
					} else {
						const saved = await tx.save({
							table: Tables.RECURRENCES,
							data: {
								description: incoming.description,
								amount: incoming.amount,
								type: incoming.type as TransactionType,
								createDate: dayjs(incoming.createDate),
								dueDate: dayjs(incoming.dueDate),
								nextExecutionDate: dayjs(incoming.nextExecutionDate),
								categoryId: localCategoryIds[0] ?? null,
								createdBy: incoming.createdBy ?? null,
								syncId: incoming.syncId,
								updatedAtHlc: incoming.updatedAtHlc,
							},
						})
						localId = saved.lastInsertId!
					}

					await tx.delete<RecurrenceCategoryRow>({
						table: Tables.RECURRENCE_CATEGORIES,
						where: { recurrenceId: localId },
					})
					for (const categoryId of localCategoryIds) {
						await tx.save<RecurrenceCategoryRow>({
							table: Tables.RECURRENCE_CATEGORIES,
							data: { recurrenceId: localId, categoryId },
						})
					}

					if (tombstone) {
						await tombstoneRepo.remove("recurrence", incoming.syncId)
					}
					appliedCount += 1
				}

				// 4. Transactions + transaction_categories (with independent field-level LWW for paymentDate)
				for (const incoming of batch.transactions) {
					trackHlc(incoming.updatedAtHlc)
					const incomingPaymentHlc = incoming.paymentUpdatedAtHlc ?? ""
					if (incomingPaymentHlc) {
						trackHlc(incomingPaymentHlc)
					}

					const tombstone = await tombstoneRepo.getOne("transaction", incoming.syncId)
					if (tombstone && compareHlc(tombstone.deletedAtHlc, incoming.updatedAtHlc) >= 0) {
						continue
					}

					const localCategoryIds = incoming.categorySyncIds
						.map((syncId) => categorySyncToId.get(syncId))
						.filter((id): id is number => id !== undefined)

					const existing = await tx.findOne<TransactionRow>({
						table: Tables.TRANSACTIONS,
						where: { syncId: incoming.syncId },
					})

					let localId: number
					let shouldUpdateCategories = true
					if (existing) {
						const generalWins = compareHlc(incoming.updatedAtHlc, existing.updatedAtHlc) > 0
						const existingPaymentHlc = existing.paymentUpdatedAtHlc ?? ""
						const paymentWins =
							incomingPaymentHlc.length > 0 && compareHlc(incomingPaymentHlc, existingPaymentHlc) > 0

						if (!generalWins && !paymentWins) {
							continue
						}

						if (generalWins) {
							const keepExistingPayment =
								existingPaymentHlc.length > 0 && compareHlc(existingPaymentHlc, incomingPaymentHlc) > 0
							await tx.update<TransactionRow>({
								table: Tables.TRANSACTIONS,
								where: { id: existing.id },
								data: {
									description: incoming.description,
									amount: incoming.amount,
									type: incoming.type as TransactionType,
									createDate: dayjs(incoming.createDate),
									dueDate: dayjs(incoming.dueDate),
									paymentDate: keepExistingPayment
										? existing.paymentDate
											? dayjs(existing.paymentDate)
											: null
										: incoming.paymentDate
											? dayjs(incoming.paymentDate)
											: null,
									paymentUpdatedAtHlc: keepExistingPayment ? existingPaymentHlc : incomingPaymentHlc,
									currentInstallment: incoming.currentInstallment,
									installments: incoming.installments,
									installmentCode: incoming.installmentCode,
									paymentMethod: incoming.paymentMethod,
									createdBy: incoming.createdBy ?? null,
									categoryId: localCategoryIds[0] ?? null,
									updatedAtHlc: incoming.updatedAtHlc,
								},
							})
						} else {
							shouldUpdateCategories = false
							await tx.update<TransactionRow>({
								table: Tables.TRANSACTIONS,
								where: { id: existing.id },
								data: {
									paymentDate: incoming.paymentDate ? dayjs(incoming.paymentDate) : null,
									paymentUpdatedAtHlc: incomingPaymentHlc,
								},
							})
						}
						localId = existing.id
					} else {
						const saved = await tx.save({
							table: Tables.TRANSACTIONS,
							data: {
								description: incoming.description,
								amount: incoming.amount,
								type: incoming.type as TransactionType,
								createDate: dayjs(incoming.createDate),
								dueDate: dayjs(incoming.dueDate),
								paymentDate: incoming.paymentDate ? dayjs(incoming.paymentDate) : null,
								paymentUpdatedAtHlc: incomingPaymentHlc,
								currentInstallment: incoming.currentInstallment,
								installments: incoming.installments,
								installmentCode: incoming.installmentCode,
								paymentMethod: incoming.paymentMethod,
								createdBy: incoming.createdBy ?? null,
								categoryId: localCategoryIds[0] ?? null,
								syncId: incoming.syncId,
								updatedAtHlc: incoming.updatedAtHlc,
							},
						})
						localId = saved.lastInsertId!
					}

					if (shouldUpdateCategories) {
						await tx.delete<TransactionCategoryRow>({
							table: Tables.TRANSACTION_CATEGORIES,
							where: { transactionId: localId },
						})
						for (const categoryId of localCategoryIds) {
							await tx.save<TransactionCategoryRow>({
								table: Tables.TRANSACTION_CATEGORIES,
								data: { transactionId: localId, categoryId },
							})
						}
					}

					if (tombstone) {
						await tombstoneRepo.remove("transaction", incoming.syncId)
					}
					appliedCount += 1
				}

				// 5. Tombstones (deletes win only if deletedAtHlc >= local updatedAtHlc)
				for (const tombstone of batch.tombstones) {
					trackHlc(tombstone.deletedAtHlc)
					await tombstoneRepo.record(
						new SyncTombstone({
							entityType: tombstone.entityType,
							syncId: tombstone.syncId,
							deletedAtHlc: tombstone.deletedAtHlc,
						})
					)

					const table =
						tombstone.entityType === "category"
							? Tables.CATEGORIES
							: tombstone.entityType === "planning"
								? Tables.PLANNINGS
								: tombstone.entityType === "recurrence"
									? Tables.RECURRENCES
									: Tables.TRANSACTIONS

					const existing = await tx.findOne<{ id: number; syncId: string; updatedAtHlc: string }>({
						table,
						where: { syncId: tombstone.syncId },
					})

					if (existing && compareHlc(tombstone.deletedAtHlc, existing.updatedAtHlc) >= 0) {
						if (tombstone.entityType === "transaction") {
							await tx.delete<TransactionCategoryRow>({
								table: Tables.TRANSACTION_CATEGORIES,
								where: { transactionId: existing.id },
							})
						} else if (tombstone.entityType === "recurrence") {
							await tx.delete<RecurrenceCategoryRow>({
								table: Tables.RECURRENCE_CATEGORIES,
								where: { recurrenceId: existing.id },
							})
						}
						await tx.delete({ table, where: { id: existing.id } })
						appliedCount += 1
					}
				}
			})
		} finally {
			this.applyingRemoteDepth -= 1
		}

		return { appliedCount, highestHlc }
	}

	private async backfillUnstampedRows(hlc: string): Promise<void> {
		const tables = [Tables.CATEGORIES, Tables.PLANNINGS, Tables.RECURRENCES, Tables.TRANSACTIONS]
		this.applyingRemoteDepth += 1
		try {
			for (const table of tables) {
				const rows = await this.executor.find<{ id: number; syncId?: string | null; updatedAtHlc?: string }>({
					table,
				})
				for (const row of rows) {
					if (!row.syncId || !row.updatedAtHlc) {
						await this.executor.update<{ id: number; syncId: string; updatedAtHlc: string }>({
							table,
							where: { id: row.id },
							data: {
								syncId: row.syncId || this.generateId(),
								updatedAtHlc: row.updatedAtHlc || hlc,
							},
						})
					}
				}
			}
		} finally {
			this.applyingRemoteDepth -= 1
		}
	}
}
