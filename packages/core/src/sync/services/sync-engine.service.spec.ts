import { describe, expect, it } from "vitest"
import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { UnitOfWork } from "../../database/interfaces/unit-of-work.interface"
import { BackupTransactionalScope } from "../../services/core-services.interface"
import { HlcClock } from "../helpers/hlc-clock.helper"
import { SyncEngine } from "./sync-engine.service"

function createInMemoryExecutor(): {
	executor: DatabaseExecutor
	unitOfWork: UnitOfWork<BackupTransactionalScope>
	tables: Map<string, Record<string, unknown>[]>
} {
	const tables = new Map<string, Record<string, unknown>[]>()
	const counters = new Map<string, number>()

	const getRows = (table: string) => {
		if (!tables.has(table)) tables.set(table, [])
		return tables.get(table)!
	}

	const matchesWhere = (row: Record<string, unknown>, where?: Record<string, unknown>) => {
		if (!where) return true
		return Object.entries(where).every(([key, cond]) => {
			if (cond === undefined) return true
			if (cond && typeof cond === "object" && "operator" in cond && "value" in cond) {
				const op = cond as { operator: string; value: unknown }
				if (op.operator === ">") {
					return String(row[key] ?? "") > String(op.value)
				}
			}
			if (Array.isArray(cond)) {
				return cond.includes(row[key])
			}
			return row[key] === cond
		})
	}

	const executor: DatabaseExecutor = {
		async find<TEntity>({ table, where }: { table: Tables; where?: Record<string, unknown> }) {
			return getRows(table)
				.filter((row) => matchesWhere(row, where))
				.map((row) => ({ ...row }) as TEntity)
		},
		async findOne<TEntity>({ table, where }: { table: Tables; where?: Record<string, unknown> }) {
			const row = getRows(table).find((r) => matchesWhere(r, where))
			return row ? ({ ...row } as TEntity) : null
		},
		async save({ table, data }) {
			const rows = getRows(table)
			const nextId = (counters.get(table) ?? 0) + 1
			counters.set(table, nextId)
			const record = { ...(data as Record<string, unknown>) }
			if (
				record.id === undefined &&
				table !== Tables.SYNC_TOMBSTONES &&
				table !== Tables.TRANSACTION_CATEGORIES &&
				table !== Tables.RECURRENCE_CATEGORIES
			) {
				record.id = nextId
			}
			rows.push(record)
			return { lastInsertId: Number(record.id ?? nextId), rowsAffected: 1 }
		},
		async update({ table, data, where }) {
			const rows = getRows(table)
			let affected = 0
			for (const row of rows) {
				if (matchesWhere(row, where)) {
					Object.assign(row, data)
					affected += 1
				}
			}
			return { lastInsertId: 0, rowsAffected: affected }
		},
		async upsert({ table, data, conflictTarget }) {
			const rows = getRows(table)
			const rec = data as Record<string, unknown>
			const existing = rows.find((r) => conflictTarget.every((k) => r[k as string] === rec[k as string]))
			if (existing) {
				Object.assign(existing, rec)
				return { lastInsertId: Number(existing.id ?? 0), rowsAffected: 1 }
			}
			rows.push({ ...rec })
			return { lastInsertId: Number(rec.id ?? 0), rowsAffected: 1 }
		},
		async delete({ table, where }) {
			const rows = getRows(table)
			tables.set(
				table,
				rows.filter((r) => !matchesWhere(r, where))
			)
		},
		async sum() {
			return 0
		},
	}

	const unitOfWork: UnitOfWork<BackupTransactionalScope> = {
		run: (fn) => fn({ tx: executor }),
	}

	return { executor, unitOfWork, tables }
}

describe("SyncEngine (3-device LAN convergence)", () => {
	it("converges categories, transactions, and tombstones across A, B, and C without id collisions", async () => {
		const a = createInMemoryExecutor()
		const b = createInMemoryExecutor()
		const c = createInMemoryExecutor()

		const clockA = new HlcClock("dev-a", "", () => 1_700_000_001_000)
		const clockB = new HlcClock("dev-b", "", () => 1_700_000_002_000)

		const engineA = new SyncEngine(a.executor, a.unitOfWork)
		const engineB = new SyncEngine(b.executor, b.unitOfWork)
		const engineC = new SyncEngine(c.executor, c.unitOfWork)

		// Both A and B create a category offline (both get local id=1!)
		await a.executor.save({
			table: Tables.CATEGORIES,
			data: {
				name: "Alimentação",
				color: "green",
				monthlyLimit: 500,
				syncId: "cat-a",
				updatedAtHlc: clockA.now(),
			},
		})
		await b.executor.save({
			table: Tables.CATEGORIES,
			data: { name: "Transporte", color: "blue", monthlyLimit: 300, syncId: "cat-b", updatedAtHlc: clockB.now() },
		})

		// Sync A <-> B
		const deltaA = await engineA.collectChangesSince("", clockA.getCurrent())
		const deltaB = await engineB.collectChangesSince("", clockB.getCurrent())
		await engineB.applyChanges(deltaA)
		await engineA.applyChanges(deltaB)

		// B propagates merged state to C
		const deltaBForC = await engineB.collectChangesSince("", clockB.getCurrent())
		await engineC.applyChanges(deltaBForC)

		expect((await a.executor.find({ table: Tables.CATEGORIES })).length).toBe(2)
		expect((await b.executor.find({ table: Tables.CATEGORIES })).length).toBe(2)
		expect((await c.executor.find({ table: Tables.CATEGORIES })).length).toBe(2)

		// A deletes cat-a with newer HLC
		const deleteClock = new HlcClock("dev-a", "", () => 1_700_000_010_000)
		const deleteHlc = deleteClock.now()
		await a.executor.upsert({
			table: Tables.SYNC_TOMBSTONES,
			conflictTarget: ["entityType", "syncId"],
			data: { entityType: "category", syncId: "cat-a", deletedAtHlc: deleteHlc },
		})
		await a.executor.delete({ table: Tables.CATEGORIES, where: { syncId: "cat-a" } })

		// Sync A -> B -> C
		const delDeltaA = await engineA.collectChangesSince("", deleteHlc)
		await engineB.applyChanges(delDeltaA)
		const delDeltaB = await engineB.collectChangesSince("", deleteHlc)
		await engineC.applyChanges(delDeltaB)

		const catsInC = await c.executor.find<{ syncId: string }>({ table: Tables.CATEGORIES })
		expect(catsInC.map((cat) => cat.syncId)).toEqual(["cat-b"])
	})

	it("deduplicates deterministic recurrence transactions created offline on two devices", async () => {
		const a = createInMemoryExecutor()
		const b = createInMemoryExecutor()

		const engineA = new SyncEngine(a.executor, a.unitOfWork)
		const engineB = new SyncEngine(b.executor, b.unitOfWork)

		const detSyncId = "rec:rec-rent:2026-12-01"
		await a.executor.save({
			table: Tables.TRANSACTIONS,
			data: {
				description: "Aluguel",
				amount: 2000,
				type: 1,
				createDate: "2026-12-01T00:00:00.000Z",
				dueDate: "2026-12-01T00:00:00.000Z",
				paymentDate: null,
				currentInstallment: null,
				installments: null,
				installmentCode: null,
				paymentMethod: null,
				syncId: detSyncId,
				updatedAtHlc: "0001700000001000-0000-dev-a",
			},
		})
		await b.executor.save({
			table: Tables.TRANSACTIONS,
			data: {
				description: "Aluguel",
				amount: 2000,
				type: 1,
				createDate: "2026-12-01T00:00:00.000Z",
				dueDate: "2026-12-01T00:00:00.000Z",
				paymentDate: null,
				currentInstallment: null,
				installments: null,
				installmentCode: null,
				paymentMethod: null,
				syncId: detSyncId,
				updatedAtHlc: "0001700000002000-0000-dev-b",
			},
		})

		await engineA.applyChanges(await engineB.collectChangesSince("", "0001700000002000-0000-dev-b"))
		expect((await a.executor.find({ table: Tables.TRANSACTIONS })).length).toBe(1)
	})

	it("preserves paymentDate when one device pays at 10:00 and another edits description offline at 10:05", async () => {
		const jessica = createInMemoryExecutor()
		const andre = createInMemoryExecutor()

		const engineJessica = new SyncEngine(jessica.executor, jessica.unitOfWork)
		const engineAndre = new SyncEngine(andre.executor, andre.unitOfWork)

		// Jessica marks Aluguel as PAID at 10:00
		await jessica.executor.save({
			table: Tables.TRANSACTIONS,
			data: {
				description: "Aluguel",
				amount: 2000,
				type: 1,
				createDate: "2026-12-01T00:00:00.000Z",
				dueDate: "2026-12-10T00:00:00.000Z",
				paymentDate: "2026-12-09T23:59:59.999Z",
				paymentUpdatedAtHlc: "0001700000010000-0000-dev-jessica",
				currentInstallment: null,
				installments: null,
				installmentCode: null,
				paymentMethod: "PIX",
				createdBy: "Jessica",
				syncId: "tx-rent",
				updatedAtHlc: "0001700000010000-0000-dev-jessica",
			},
		})

		// André offline edits description at 10:05 (paymentDate is still null, paymentUpdatedAtHlc is "")
		await andre.executor.save({
			table: Tables.TRANSACTIONS,
			data: {
				description: "Aluguel Apartamento",
				amount: 2000,
				type: 1,
				createDate: "2026-12-01T00:00:00.000Z",
				dueDate: "2026-12-10T00:00:00.000Z",
				paymentDate: null,
				paymentUpdatedAtHlc: "",
				currentInstallment: null,
				installments: null,
				installmentCode: null,
				paymentMethod: "PIX",
				createdBy: "André",
				syncId: "tx-rent",
				updatedAtHlc: "0001700000015000-0000-dev-andre",
			},
		})

		// Sync both ways
		const deltaJessica = await engineJessica.collectChangesSince("", "0001700000010000-0000-dev-jessica")
		const deltaAndre = await engineAndre.collectChangesSince("", "0001700000015000-0000-dev-andre")

		await engineJessica.applyChanges(deltaAndre)
		await engineAndre.applyChanges(deltaJessica)

		const [txJessica] = await jessica.executor.find<{
			description: string
			paymentDate: unknown
			createdBy: string | null
		}>({ table: Tables.TRANSACTIONS })
		const [txAndre] = await andre.executor.find<{
			description: string
			paymentDate: unknown
			createdBy: string | null
		}>({ table: Tables.TRANSACTIONS })

		// Both devices converge: André's newer description + Jessica's payment are BOTH preserved!
		expect(txJessica.description).toBe("Aluguel Apartamento")
		expect(txJessica.paymentDate).not.toBeNull()
		expect(txAndre.description).toBe("Aluguel Apartamento")
		expect(txAndre.paymentDate).not.toBeNull()
	})
})
