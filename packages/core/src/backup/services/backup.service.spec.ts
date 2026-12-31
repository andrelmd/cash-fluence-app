/// <reference types="node" />
import { readFileSync } from "node:fs"
import { DatabaseSync, SQLInputValue } from "node:sqlite"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import dayjs from "dayjs"
import { describe, expect, it, vi } from "vitest"
import { Tables } from "../../database/constants/tables.constants"
import { DataMapper } from "../../database/helpers/data-mapper.helper"
import { QueryBuilder } from "../../database/helpers/query-builder.helper"
import { WhereClauseBuilder } from "../../database/helpers/where-clause-builder.helper"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { DeleteOptions } from "../../database/interfaces/delete-options.interface"
import { MutationResult } from "../../database/interfaces/mutation-result.interface"
import { SaveOptions } from "../../database/interfaces/save-options.interface"
import { SelectOptions } from "../../database/interfaces/select-options.interface"
import { SumOptions } from "../../database/interfaces/sum-options.interface"
import { UnitOfWork } from "../../database/interfaces/unit-of-work.interface"
import { UpdateOptions } from "../../database/interfaces/update-options.interface"
import { UpsertOptions } from "../../database/interfaces/upsert-options.interface"
import { DatabaseUnitOfWork } from "../../database/services/database-unit-of-work.service"
import { BackupTransactionalScope } from "../../services/core-services.interface"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { BackupPayloadSchema } from "../schemas/backup-payload.schema"
import { BackupService } from "./backup.service"

type RawRow = Record<string, unknown>

const createInMemoryRelationalHarness = () => {
	const dataMapper = new DataMapper()
	const queryBuilder = new QueryBuilder(dataMapper)

	let store: Record<Tables, RawRow[]> = {
		[Tables.CATEGORIES]: [],
		[Tables.TRANSACTIONS]: [],
		[Tables.TRANSACTION_CATEGORIES]: [],
		[Tables.PLANNINGS]: [],
		[Tables.RECURRENCES]: [],
		[Tables.RECURRENCE_CATEGORIES]: [],
		[Tables.LOCKS]: [],
		[Tables.SYNC_DEVICE_STATE]: [],
		[Tables.SYNC_PEERS]: [],
		[Tables.SYNC_TOMBSTONES]: [],
	}

	const cloneStore = (source: Record<Tables, RawRow[]>): Record<Tables, RawRow[]> => ({
		[Tables.CATEGORIES]: source[Tables.CATEGORIES].map((row) => ({ ...row })),
		[Tables.TRANSACTIONS]: source[Tables.TRANSACTIONS].map((row) => ({ ...row })),
		[Tables.TRANSACTION_CATEGORIES]: source[Tables.TRANSACTION_CATEGORIES].map((row) => ({ ...row })),
		[Tables.PLANNINGS]: source[Tables.PLANNINGS].map((row) => ({ ...row })),
		[Tables.RECURRENCES]: source[Tables.RECURRENCES].map((row) => ({ ...row })),
		[Tables.RECURRENCE_CATEGORIES]: source[Tables.RECURRENCE_CATEGORIES].map((row) => ({ ...row })),
		[Tables.LOCKS]: source[Tables.LOCKS].map((row) => ({ ...row })),
		[Tables.SYNC_DEVICE_STATE]: source[Tables.SYNC_DEVICE_STATE].map((row) => ({ ...row })),
		[Tables.SYNC_PEERS]: source[Tables.SYNC_PEERS].map((row) => ({ ...row })),
		[Tables.SYNC_TOMBSTONES]: source[Tables.SYNC_TOMBSTONES].map((row) => ({ ...row })),
	})

	const toRawPersistenceRow = (data: Record<string, unknown>): RawRow => {
		const raw: RawRow = {}
		for (const [key, value] of Object.entries(data)) {
			if (value === undefined) continue
			raw[dataMapper.toColumnName(key)] = dataMapper.serializeValue(value)
		}
		return raw
	}

	const assertForeignKeysOnInsert = (target: Record<Tables, RawRow[]>, table: Tables, row: RawRow): void => {
		const categoryIds = new Set(target[Tables.CATEGORIES].map((item) => item.id))
		const transactionIds = new Set(target[Tables.TRANSACTIONS].map((item) => item.id))
		const recurrenceIds = new Set(target[Tables.RECURRENCES].map((item) => item.id))

		if (table === Tables.TRANSACTION_CATEGORIES) {
			if (!transactionIds.has(row.transaction_id) || !categoryIds.has(row.category_id)) {
				throw new Error("FOREIGN KEY constraint failed on transaction_categories")
			}
		} else if (table === Tables.RECURRENCE_CATEGORIES) {
			if (!recurrenceIds.has(row.recurrence_id) || !categoryIds.has(row.category_id)) {
				throw new Error("FOREIGN KEY constraint failed on recurrence_categories")
			}
		} else if (table === Tables.PLANNINGS) {
			if (!categoryIds.has(row.category_id)) {
				throw new Error("FOREIGN KEY constraint failed on plannings")
			}
		} else if (table === Tables.TRANSACTIONS || table === Tables.RECURRENCES) {
			if (row.category_id != null && !categoryIds.has(row.category_id)) {
				throw new Error(`FOREIGN KEY constraint failed on ${table}`)
			}
		}
	}

	const assertForeignKeysOnDelete = (
		target: Record<Tables, RawRow[]>,
		table: Tables,
		remainingRows: RawRow[]
	): void => {
		if (table === Tables.CATEGORIES) {
			const remainingIds = new Set(remainingRows.map((item) => item.id))
			const referencedByChild = [
				...target[Tables.TRANSACTION_CATEGORIES],
				...target[Tables.RECURRENCE_CATEGORIES],
				...target[Tables.PLANNINGS],
				...target[Tables.TRANSACTIONS],
				...target[Tables.RECURRENCES],
			].some((item) => item.category_id != null && !remainingIds.has(item.category_id))
			if (referencedByChild) throw new Error("FOREIGN KEY constraint failed deleting categories")
		} else if (table === Tables.TRANSACTIONS) {
			const remainingIds = new Set(remainingRows.map((item) => item.id))
			if (target[Tables.TRANSACTION_CATEGORIES].some((item) => !remainingIds.has(item.transaction_id))) {
				throw new Error("FOREIGN KEY constraint failed deleting transactions")
			}
		} else if (table === Tables.RECURRENCES) {
			const remainingIds = new Set(remainingRows.map((item) => item.id))
			if (target[Tables.RECURRENCE_CATEGORIES].some((item) => !remainingIds.has(item.recurrence_id))) {
				throw new Error("FOREIGN KEY constraint failed deleting recurrences")
			}
		}
	}

	const createExecutorFor = (getStore: () => Record<Tables, RawRow[]>): DatabaseExecutor => ({
		find: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> => {
			queryBuilder.buildSelectQuery(options)
			const rows = [...getStore()[options.table]]

			const filtered = options.where
				? rows.filter((row) =>
						Object.entries(options.where!).every(([key, expected]) => {
							const column = dataMapper.toColumnName(key)
							if (Array.isArray(expected)) return (expected as unknown[]).includes(row[column])
							return row[column] === expected
						})
					)
				: rows

			if (options.orderBy) {
				const orderEntries = Object.entries(options.orderBy)
				filtered.sort((a, b) => {
					for (const [key, direction] of orderEntries) {
						const column = dataMapper.toColumnName(key)
						const left = Number(a[column])
						const right = Number(b[column])
						if (left !== right) {
							return direction === "asc" ? left - right : right - left
						}
					}
					return 0
				})
			}

			return filtered.map((row) => dataMapper.transformToEntity<TEntity>(row))
		},
		findOne: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> => {
			const rows = await createExecutorFor(getStore).find({ ...options, limit: 1 })
			return rows[0] ?? null
		},
		sum: async <TEntity>(_options: SumOptions<TEntity>): Promise<number> => 0,
		save: async <TEntity>(options: SaveOptions<TEntity>): Promise<MutationResult> => {
			queryBuilder.buildInsertQuery(options)
			const target = getStore()
			const row = toRawPersistenceRow(options.data as Record<string, unknown>)
			assertForeignKeysOnInsert(target, options.table, row)
			target[options.table].push(row)
			return { rowsAffected: 1, lastInsertId: typeof row.id === "number" ? row.id : undefined }
		},
		update: async <TEntity>(_options: UpdateOptions<TEntity>): Promise<MutationResult> => ({ rowsAffected: 0 }),
		delete: async <TEntity>(options: DeleteOptions<TEntity>): Promise<void> => {
			queryBuilder.buildDeleteQuery(options)
			const target = getStore()
			const where = options.where ?? {}
			const remaining = target[options.table].filter(
				(row) =>
					!Object.entries(where).every(([key, expected]) => {
						const column = dataMapper.toColumnName(key)
						if (Array.isArray(expected)) return (expected as unknown[]).includes(row[column])
						return row[column] === expected
					})
			)
			assertForeignKeysOnDelete(target, options.table, remaining)
			target[options.table] = remaining
		},
		upsert: async <TEntity>(_options: UpsertOptions<TEntity>): Promise<MutationResult> => ({ rowsAffected: 0 }),
	})

	const executor = createExecutorFor(() => store)

	const unitOfWork = new DatabaseUnitOfWork<BackupTransactionalScope>(
		{
			runInTransaction: async <TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>) => {
				const snapshot = cloneStore(store)
				const result = await callback(createExecutorFor(() => snapshot))
				store = snapshot
				return result
			},
		},
		(tx) => ({ tx })
	)

	return { executor, unitOfWork }
}

const createMockExecutor = (): DatabaseExecutor => ({
	find: vi.fn().mockResolvedValue([]),
	findOne: vi.fn().mockResolvedValue(null),
	sum: vi.fn().mockResolvedValue(0),
	save: vi.fn().mockResolvedValue({ rowsAffected: 1, lastInsertId: 1 }),
	update: vi.fn().mockResolvedValue({ rowsAffected: 1 }),
	delete: vi.fn().mockResolvedValue(undefined),
	upsert: vi.fn().mockResolvedValue({ rowsAffected: 1 }),
})

describe("BackupService", () => {
	describe("exportJson", () => {
		it("reads all 6 tables deterministically, serializes Dayjs values to ISO, and formats pretty JSON", async () => {
			const executor = createMockExecutor()
			const unitOfWork: UnitOfWork<BackupTransactionalScope> = {
				run: vi.fn(),
			}
			const fixedNow = () => new Date("2026-04-15T14:30:00.000Z")

			vi.mocked(executor.find).mockImplementation(async ({ table }) => {
				switch (table) {
					case Tables.CATEGORIES:
						return [{ id: 1, name: "Casa", color: "amber", monthlyLimit: null }]
					case Tables.TRANSACTIONS:
						return [
							{
								id: 10,
								description: "Conta de luz",
								amount: 199.9,
								type: TransactionType.EXPENSE,
								createDate: dayjs("2026-04-01T00:00:00.000Z"),
								dueDate: dayjs("2026-04-10T00:00:00.000Z"),
								paymentDate: dayjs("2026-04-09T23:59:59.999Z"),
								currentInstallment: null,
								installments: null,
								installmentCode: null,
								paymentMethod: "pix",
								categoryId: null,
							},
						]
					case Tables.TRANSACTION_CATEGORIES:
						return [{ transactionId: 10, categoryId: 1 }]
					case Tables.PLANNINGS:
						return [{ id: 20, amount: 500, categoryId: 1, month: 4, year: 2026 }]
					case Tables.RECURRENCES:
						return [
							{
								id: 30,
								description: "Internet",
								amount: 120,
								type: TransactionType.EXPENSE,
								createDate: dayjs("2026-01-01T00:00:00.000Z"),
								dueDate: dayjs("2026-01-15T00:00:00.000Z"),
								nextExecutionDate: dayjs("2026-05-15T00:00:00.000Z"),
								categoryId: null,
							},
						]
					case Tables.RECURRENCE_CATEGORIES:
						return [{ recurrenceId: 30, categoryId: 1 }]
					default:
						return []
				}
			})

			const service = new BackupService(executor, unitOfWork, fixedNow)
			const rawJson = await service.exportJson()
			const parsed = BackupPayloadSchema.parse(JSON.parse(rawJson))

			expect(rawJson).toBe(JSON.stringify(parsed, null, 2))
			expect(parsed.exportedAt).toBe("2026-04-15T14:30:00.000Z")
			expect(parsed.data.categories).toEqual([{ id: 1, name: "Casa", color: "amber", monthlyLimit: null }])
			expect(parsed.data.transactions).toEqual([
				{
					id: 10,
					description: "Conta de luz",
					amount: 199.9,
					type: TransactionType.EXPENSE,
					createDate: "2026-04-01T00:00:00.000Z",
					dueDate: "2026-04-10T00:00:00.000Z",
					paymentDate: "2026-04-09T23:59:59.999Z",
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: "pix",
					createdBy: null,
					categoryId: null,
				},
			])
			expect(parsed.data.transactionCategories).toEqual([{ transactionId: 10, categoryId: 1 }])
			expect(parsed.data.plannings).toEqual([{ id: 20, amount: 500, categoryId: 1, month: 4, year: 2026 }])
			expect(parsed.data.recurrences).toEqual([
				{
					id: 30,
					description: "Internet",
					amount: 120,
					type: TransactionType.EXPENSE,
					createDate: "2026-01-01T00:00:00.000Z",
					dueDate: "2026-01-15T00:00:00.000Z",
					nextExecutionDate: "2026-05-15T00:00:00.000Z",
					createdBy: null,
					categoryId: null,
				},
			])
			expect(parsed.data.recurrenceCategories).toEqual([{ recurrenceId: 30, categoryId: 1 }])

			expect(executor.find).toHaveBeenCalledWith({ table: Tables.CATEGORIES, orderBy: { id: "asc" } })
			expect(executor.find).toHaveBeenCalledWith({ table: Tables.TRANSACTIONS, orderBy: { id: "asc" } })
			expect(executor.find).toHaveBeenCalledWith({
				table: Tables.TRANSACTION_CATEGORIES,
				orderBy: { transactionId: "asc", categoryId: "asc" },
			})
			expect(executor.find).toHaveBeenCalledWith({ table: Tables.PLANNINGS, orderBy: { id: "asc" } })
			expect(executor.find).toHaveBeenCalledWith({ table: Tables.RECURRENCES, orderBy: { id: "asc" } })
			expect(executor.find).toHaveBeenCalledWith({
				table: Tables.RECURRENCE_CATEGORIES,
				orderBy: { recurrenceId: "asc", categoryId: "asc" },
			})
		})
	})

	describe("importJson", () => {
		it("rejects malformed JSON before touching unitOfWork", async () => {
			const executor = createMockExecutor()
			const unitOfWork: UnitOfWork<BackupTransactionalScope> = { run: vi.fn() }
			const service = new BackupService(executor, unitOfWork)

			await expect(service.importJson("{invalid-json")).rejects.toThrow(/JSON/i)
			expect(unitOfWork.run).not.toHaveBeenCalled()
		})

		it("rejects invalid schema or broken referential integrity before touching unitOfWork", async () => {
			const executor = createMockExecutor()
			const unitOfWork: UnitOfWork<BackupTransactionalScope> = { run: vi.fn() }
			const service = new BackupService(executor, unitOfWork)

			const brokenFkBackup = JSON.stringify({
				format: "cash-fluence-backup",
				version: 1,
				exportedAt: "2026-04-10T12:00:00.000Z",
				data: {
					categories: [],
					transactions: [],
					transactionCategories: [{ transactionId: 1, categoryId: 99 }],
					plannings: [],
					recurrences: [],
					recurrenceCategories: [],
				},
			})

			await expect(service.importJson(brokenFkBackup)).rejects.toThrow(/inválid|referência|backup/i)
			expect(unitOfWork.run).not.toHaveBeenCalled()
		})

		it("skips deletes on empty tables and executes deletes/inserts in FK-safe order with chunking <= 500", async () => {
			const executor = createMockExecutor()
			const tx = createMockExecutor()
			const unitOfWork: UnitOfWork<BackupTransactionalScope> = {
				run: vi.fn(async (work) => work({ tx })),
			}

			const existingTxCategories = Array.from({ length: 505 }, (_, index) => ({
				transactionId: index + 1,
				categoryId: 1,
			}))
			existingTxCategories.push({ transactionId: 1, categoryId: 2 })

			const existingTransactions = Array.from({ length: 505 }, (_, index) => ({ id: index + 1 }))

			vi.mocked(tx.find).mockImplementation(async ({ table }) => {
				if (table === Tables.TRANSACTION_CATEGORIES) return existingTxCategories
				if (table === Tables.RECURRENCE_CATEGORIES) return []
				if (table === Tables.PLANNINGS) return []
				if (table === Tables.TRANSACTIONS) return existingTransactions
				if (table === Tables.RECURRENCES) return [{ id: 7 }]
				if (table === Tables.CATEGORIES) return [{ id: 1 }]
				return []
			})

			const callLog: string[] = []
			vi.mocked(tx.delete).mockImplementation(async ({ table, where }) => {
				const keys = Object.values(where ?? {})[0] as number[]
				callLog.push(`delete:${table}:${keys.length}`)
			})
			vi.mocked(tx.save).mockImplementation(async ({ table }) => {
				callLog.push(`save:${table}`)
				return { rowsAffected: 1, lastInsertId: 1 }
			})

			const service = new BackupService(executor, unitOfWork)
			const summary = await service.importJson(
				JSON.stringify({
					format: "cash-fluence-backup",
					version: 1,
					exportedAt: "2026-04-10T12:00:00.000Z",
					data: {
						categories: [{ id: 1, name: "Moradia", color: "blue", monthlyLimit: 2000 }],
						transactions: [
							{
								id: 10,
								description: "Aluguel",
								amount: 1500,
								type: TransactionType.EXPENSE,
								createDate: "2026-04-01T00:00:00.000Z",
								dueDate: "2026-04-05T00:00:00.000Z",
								paymentDate: null,
								currentInstallment: null,
								installments: null,
								installmentCode: null,
								paymentMethod: null,
								categoryId: null,
							},
						],
						transactionCategories: [{ transactionId: 10, categoryId: 1 }],
						plannings: [{ id: 20, amount: 2000, categoryId: 1, month: 4, year: 2026 }],
						recurrences: [
							{
								id: 30,
								description: "Condomínio",
								amount: 500,
								type: TransactionType.EXPENSE,
								createDate: "2026-01-01T00:00:00.000Z",
								dueDate: "2026-01-10T00:00:00.000Z",
								nextExecutionDate: "2026-05-10T00:00:00.000Z",
								categoryId: null,
							},
						],
						recurrenceCategories: [{ recurrenceId: 30, categoryId: 1 }],
					},
				})
			)

			expect(summary).toEqual({
				categories: 1,
				transactions: 1,
				transactionCategories: 1,
				plannings: 1,
				recurrences: 1,
				recurrenceCategories: 1,
			})

			expect(callLog).toEqual([
				`delete:${Tables.TRANSACTION_CATEGORIES}:500`,
				`delete:${Tables.TRANSACTION_CATEGORIES}:5`,
				`delete:${Tables.TRANSACTIONS}:500`,
				`delete:${Tables.TRANSACTIONS}:5`,
				`delete:${Tables.RECURRENCES}:1`,
				`delete:${Tables.CATEGORIES}:1`,
				`save:${Tables.CATEGORIES}`,
				`save:${Tables.TRANSACTIONS}`,
				`save:${Tables.TRANSACTION_CATEGORIES}`,
				`save:${Tables.PLANNINGS}`,
				`save:${Tables.RECURRENCES}`,
				`save:${Tables.RECURRENCE_CATEGORIES}`,
			])
		})
	})

	describe("relational round-trip & rollback", () => {
		it("exports and re-imports all 6 tables preserving exact ids, nulls, and Dayjs dates", async () => {
			const { executor, unitOfWork } = createInMemoryRelationalHarness()

			await executor.save({
				table: Tables.CATEGORIES,
				data: { id: 1, name: "Alimentação", color: "green", monthlyLimit: 800 },
			})
			await executor.save({
				table: Tables.CATEGORIES,
				data: { id: 2, name: "Salário", color: "blue", monthlyLimit: null },
			})
			await executor.save({
				table: Tables.TRANSACTIONS,
				data: {
					id: 100,
					description: "Compra parcelada",
					amount: 300,
					type: TransactionType.EXPENSE,
					createDate: dayjs("2026-04-01T00:00:00.000Z"),
					dueDate: dayjs("2026-04-10T00:00:00.000Z"),
					paymentDate: dayjs("2026-04-09T23:59:59.999Z"),
					currentInstallment: 1,
					installments: 3,
					installmentCode: "code-123",
					paymentMethod: "credit",
					categoryId: null,
				},
			})
			await executor.save({
				table: Tables.TRANSACTION_CATEGORIES,
				data: { transactionId: 100, categoryId: 1 },
			})
			await executor.save({
				table: Tables.PLANNINGS,
				data: { id: 50, amount: 800, categoryId: 1, month: 4, year: 2026 },
			})
			await executor.save({
				table: Tables.RECURRENCES,
				data: {
					id: 70,
					description: "Salário mensal",
					amount: 5000,
					type: TransactionType.INCOME,
					createDate: dayjs("2026-01-01T00:00:00.000Z"),
					dueDate: dayjs("2026-01-05T00:00:00.000Z"),
					nextExecutionDate: dayjs("2026-05-05T00:00:00.000Z"),
					categoryId: null,
				},
			})
			await executor.save({
				table: Tables.RECURRENCE_CATEGORIES,
				data: { recurrenceId: 70, categoryId: 2 },
			})

			const fixedNow = () => new Date("2026-04-15T10:00:00.000Z")
			const service = new BackupService(executor, unitOfWork, fixedNow)
			const exported = await service.exportJson()

			await executor.save({
				table: Tables.CATEGORIES,
				data: { id: 99, name: "Temporária", color: "red", monthlyLimit: null },
			})

			const summary = await service.importJson(exported)
			expect(summary).toEqual({
				categories: 2,
				transactions: 1,
				transactionCategories: 1,
				plannings: 1,
				recurrences: 1,
				recurrenceCategories: 1,
			})

			const reExported = await service.exportJson()
			expect(reExported).toBe(exported)

			const persistedTx = await executor.findOne<{
				id: number
				paymentDate: dayjs.Dayjs | null
				installmentCode: string | null
				paymentMethod: string | null
			}>({
				table: Tables.TRANSACTIONS,
				where: { id: 100 },
			})
			expect(dayjs.isDayjs(persistedTx?.paymentDate)).toBe(true)
			expect(persistedTx?.installmentCode).toBe("code-123")
			expect(persistedTx?.paymentMethod).toBe("credit")
		})

		it("rolls back all deletions and inserts when a mid-import insert fails", async () => {
			const { executor, unitOfWork } = createInMemoryRelationalHarness()

			await executor.save({
				table: Tables.CATEGORIES,
				data: { id: 1, name: "Original", color: "teal", monthlyLimit: 500 },
			})
			await executor.save({
				table: Tables.TRANSACTIONS,
				data: {
					id: 10,
					description: "Transação original",
					amount: 42,
					type: TransactionType.EXPENSE,
					createDate: dayjs("2026-04-01T00:00:00.000Z"),
					dueDate: dayjs("2026-04-02T00:00:00.000Z"),
					paymentDate: null,
					currentInstallment: null,
					installments: null,
					installmentCode: null,
					paymentMethod: null,
					categoryId: null,
				},
			})

			let saveCount = 0
			const failingUnitOfWork: UnitOfWork<BackupTransactionalScope> = {
				run: (work) =>
					unitOfWork.run(async ({ tx }) =>
						work({
							tx: {
								...tx,
								save: async (options) => {
									saveCount++
									if (saveCount === 2) {
										throw new Error("Simulated mid-import insert failure")
									}
									return tx.save(options)
								},
							},
						})
					),
			}

			const service = new BackupService(executor, failingUnitOfWork)
			const validPayload = JSON.stringify({
				format: "cash-fluence-backup",
				version: 1,
				exportedAt: "2026-04-10T12:00:00.000Z",
				data: {
					categories: [{ id: 2, name: "Nova", color: "rose", monthlyLimit: null }],
					transactions: [
						{
							id: 20,
							description: "Nova transação",
							amount: 100,
							type: TransactionType.INCOME,
							createDate: "2026-04-01T00:00:00.000Z",
							dueDate: "2026-04-01T00:00:00.000Z",
							paymentDate: null,
							currentInstallment: null,
							installments: null,
							installmentCode: null,
							paymentMethod: null,
							categoryId: null,
						},
					],
					transactionCategories: [],
					plannings: [],
					recurrences: [],
					recurrenceCategories: [],
				},
			})

			await expect(service.importJson(validPayload)).rejects.toThrow("Simulated mid-import insert failure")

			const categoriesAfter = await executor.find<{ id: number; name: string }>({ table: Tables.CATEGORIES })
			const transactionsAfter = await executor.find<{ id: number; description: string }>({
				table: Tables.TRANSACTIONS,
			})
			expect(categoriesAfter).toEqual([{ id: 1, name: "Original", color: "teal", monthlyLimit: 500 }])
			expect(transactionsAfter).toHaveLength(1)
			expect(transactionsAfter[0].id).toBe(10)
			expect(transactionsAfter[0].description).toBe("Transação original")
		})
	})

	describe("real node:sqlite edge-case probes", () => {
		const sqlDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../database/sql")

		const createRealSqliteHarness = () => {
			const db = new DatabaseSync(":memory:")
			const dataMapper = new DataMapper()
			const queryBuilder = new QueryBuilder(dataMapper)

			db.exec("PRAGMA foreign_keys = OFF;")
			for (const fileName of ["v1.sql", "v2.sql", "v3.sql", "v4.sql", "v5.sql", "v6.sql"]) {
				db.exec(readFileSync(resolve(sqlDir, fileName), "utf8"))
			}
			const fkErrors = db.prepare("PRAGMA foreign_key_check;").all()
			expect(fkErrors).toEqual([])
			db.exec("PRAGMA foreign_keys = ON;")

			const toNamedParams = (values: unknown[]): Record<string, SQLInputValue> => {
				const params: Record<string, SQLInputValue> = {}
				values.forEach((value, index) => {
					params[`$${index + 1}`] = (typeof value === "boolean" ? Number(value) : value) as SQLInputValue
				})
				return params
			}

			const executor: DatabaseExecutor = {
				find: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity[]> => {
					const { query, values } = queryBuilder.buildSelectQuery(options)
					const rows = db.prepare(query).all(toNamedParams(values)) as Record<string, unknown>[]
					return rows.map((row) => dataMapper.transformToEntity<TEntity>(row))
				},
				findOne: async <TEntity>(options: SelectOptions<TEntity>): Promise<TEntity | null> => {
					const { query, values } = queryBuilder.buildSelectQuery({ ...options, limit: 1 })
					const rows = db.prepare(query).all(toNamedParams(values)) as Record<string, unknown>[]
					return rows.length === 0 ? null : dataMapper.transformToEntity<TEntity>(rows[0])
				},
				sum: async <TEntity>(options: SumOptions<TEntity>): Promise<number> => {
					const { query, values } = queryBuilder.buildSumQuery(options)
					const rows = db.prepare(query).all(toNamedParams(values)) as Array<{ total: number | null }>
					return Number(rows[0]?.total ?? 0)
				},
				save: async <TEntity>(options: SaveOptions<TEntity>): Promise<MutationResult> => {
					const { query, values } = queryBuilder.buildInsertQuery(options)
					const rows = db.prepare(query).all(toNamedParams(values)) as Record<string, unknown>[]
					return {
						rowsAffected: rows.length,
						lastInsertId: typeof rows[0]?.id === "number" ? rows[0].id : undefined,
					}
				},
				update: async <TEntity>(options: UpdateOptions<TEntity>): Promise<MutationResult> => {
					const { query, values } = queryBuilder.buildUpdateQuery(options)
					const rows = db.prepare(query).all(toNamedParams(values)) as Record<string, unknown>[]
					return {
						rowsAffected: rows.length,
						lastInsertId: typeof rows[0]?.id === "number" ? rows[0].id : undefined,
					}
				},
				delete: async <TEntity>(options: DeleteOptions<TEntity>): Promise<void> => {
					const { query, values } = queryBuilder.buildDeleteQuery(options)
					db.prepare(query).run(toNamedParams(values))
				},
				upsert: async <TEntity>(options: UpsertOptions<TEntity>): Promise<MutationResult> => {
					const { query, values } = queryBuilder.buildUpsertQuery(options)
					const rows = db.prepare(query).all(toNamedParams(values)) as Record<string, unknown>[]
					return {
						rowsAffected: rows.length,
						lastInsertId: typeof rows[0]?.id === "number" ? rows[0].id : undefined,
					}
				},
			}

			const unitOfWork = new DatabaseUnitOfWork<BackupTransactionalScope>(
				{
					runInTransaction: async <TResult>(callback: (tx: DatabaseExecutor) => Promise<TResult>) => {
						db.exec("BEGIN IMMEDIATE;")
						try {
							const result = await callback(executor)
							db.exec("COMMIT;")
							return result
						} catch (error) {
							db.exec("ROLLBACK;")
							throw error
						}
					},
				},
				(tx) => ({ tx })
			)

			return { db, executor, unitOfWork }
		}

		it("exports empty database and imports empty backup without ever passing empty IN arrays to WhereClauseBuilder", async () => {
			const { db, executor, unitOfWork } = createRealSqliteHarness()
			const fixedNow = () => new Date("2026-04-15T12:00:00.000Z")
			const service = new BackupService(executor, unitOfWork, fixedNow)

			const whereBuildSpy = vi.spyOn(WhereClauseBuilder.prototype, "build")
			const deleteSpy = vi.spyOn(executor, "delete")

			try {
				const emptyExport = await service.exportJson()
				const parsedEmpty = BackupPayloadSchema.parse(JSON.parse(emptyExport))
				expect(parsedEmpty.data).toEqual({
					categories: [],
					transactions: [],
					transactionCategories: [],
					plannings: [],
					recurrences: [],
					recurrenceCategories: [],
				})

				const summaryOnEmptyDb = await service.importJson(emptyExport)
				expect(summaryOnEmptyDb).toEqual({
					categories: 0,
					transactions: 0,
					transactionCategories: 0,
					plannings: 0,
					recurrences: 0,
					recurrenceCategories: 0,
				})
				expect(deleteSpy).not.toHaveBeenCalled()

				// Populate DB and import empty backup: clears populated tables without calling WhereClauseBuilder on empty arrays
				await executor.save({
					table: Tables.CATEGORIES,
					data: { id: 1, name: "Casa", color: "blue", monthlyLimit: null },
				})
				await executor.save({
					table: Tables.TRANSACTIONS,
					data: {
						id: 10,
						description: "Água",
						amount: 80,
						type: TransactionType.EXPENSE,
						createDate: dayjs("2026-04-01T00:00:00.000Z"),
						dueDate: dayjs("2026-04-05T00:00:00.000Z"),
						paymentDate: null,
						currentInstallment: null,
						installments: null,
						installmentCode: null,
						paymentMethod: null,
						categoryId: null,
					},
				})
				await executor.save({
					table: Tables.TRANSACTION_CATEGORIES,
					data: { transactionId: 10, categoryId: 1 },
				})

				whereBuildSpy.mockClear()
				deleteSpy.mockClear()

				const summaryClearingDb = await service.importJson(emptyExport)
				expect(summaryClearingDb.categories).toBe(0)
				expect(deleteSpy).toHaveBeenCalledTimes(3)

				for (const [whereArg] of whereBuildSpy.mock.calls) {
					if (!whereArg) continue
					for (const value of Object.values(whereArg)) {
						if (Array.isArray(value)) {
							expect(value.length).toBeGreaterThan(0)
						}
					}
				}

				const reExported = JSON.parse(await service.exportJson())
				expect(reExported.data).toEqual(parsedEmpty.data)
			} finally {
				whereBuildSpy.mockRestore()
				deleteSpy.mockRestore()
				db.close()
			}
		})

		it("deletes > 500 existing rows (505 rows per table) in chunked batches of <= 500 under SQLite FK constraints", async () => {
			const { db, executor, unitOfWork } = createRealSqliteHarness()
			const service = new BackupService(executor, unitOfWork)

			try {
				await unitOfWork.run(async ({ tx }) => {
					for (let i = 1; i <= 505; i++) {
						await tx.save({
							table: Tables.CATEGORIES,
							data: { id: i, name: `Cat ${i}`, color: "blue", monthlyLimit: i * 10 },
						})
						await tx.save({
							table: Tables.TRANSACTIONS,
							data: {
								id: i,
								description: `Tx ${i}`,
								amount: i,
								type: TransactionType.EXPENSE,
								createDate: dayjs("2026-04-01T00:00:00.000Z"),
								dueDate: dayjs("2026-04-02T00:00:00.000Z"),
								paymentDate: null,
								currentInstallment: null,
								installments: null,
								installmentCode: null,
								paymentMethod: null,
								categoryId: null,
							},
						})
						await tx.save({
							table: Tables.TRANSACTION_CATEGORIES,
							data: { transactionId: i, categoryId: i },
						})
						await tx.save({
							table: Tables.PLANNINGS,
							data: { id: i, amount: 100, categoryId: i, month: 4, year: 2026 },
						})
						await tx.save({
							table: Tables.RECURRENCES,
							data: {
								id: i,
								description: `Rec ${i}`,
								amount: 50,
								type: TransactionType.INCOME,
								createDate: dayjs("2026-01-01T00:00:00.000Z"),
								dueDate: dayjs("2026-01-05T00:00:00.000Z"),
								nextExecutionDate: dayjs("2026-05-05T00:00:00.000Z"),
								categoryId: null,
							},
						})
						await tx.save({
							table: Tables.RECURRENCE_CATEGORIES,
							data: { recurrenceId: i, categoryId: i },
						})
					}
					// Extra category on transaction 1 so transaction_categories has 506 rows across 505 unique transactionIds
					await tx.save({
						table: Tables.TRANSACTION_CATEGORIES,
						data: { transactionId: 1, categoryId: 2 },
					})
				})

				const deleteBatches: string[] = []
				const origDelete = executor.delete.bind(executor)
				const deleteSpy = vi.spyOn(executor, "delete").mockImplementation(async (options) => {
					const values = Object.values(options.where ?? {})[0] as number[]
					expect(values.length).toBeGreaterThan(0)
					expect(values.length).toBeLessThanOrEqual(500)
					deleteBatches.push(`${options.table}:${values.length}`)
					return origDelete(options)
				})

				const summary = await service.importJson(
					JSON.stringify({
						format: "cash-fluence-backup",
						version: 1,
						exportedAt: "2026-04-10T12:00:00.000Z",
						data: {
							categories: [{ id: 9001, name: "Substituta", color: "emerald", monthlyLimit: null }],
							transactions: [],
							transactionCategories: [],
							plannings: [],
							recurrences: [],
							recurrenceCategories: [],
						},
					})
				)

				expect(summary.categories).toBe(1)
				expect(deleteBatches).toEqual([
					`${Tables.TRANSACTION_CATEGORIES}:500`,
					`${Tables.TRANSACTION_CATEGORIES}:5`,
					`${Tables.RECURRENCE_CATEGORIES}:500`,
					`${Tables.RECURRENCE_CATEGORIES}:5`,
					`${Tables.PLANNINGS}:500`,
					`${Tables.PLANNINGS}:5`,
					`${Tables.TRANSACTIONS}:500`,
					`${Tables.TRANSACTIONS}:5`,
					`${Tables.RECURRENCES}:500`,
					`${Tables.RECURRENCES}:5`,
					`${Tables.CATEGORIES}:500`,
					`${Tables.CATEGORIES}:5`,
				])

				const remainingCategories = await executor.find<{ id: number; name: string }>({
					table: Tables.CATEGORIES,
				})
				expect(remainingCategories).toMatchObject([
					{ id: 9001, name: "Substituta", color: "emerald", monthlyLimit: null },
				])
				expect(await executor.find({ table: Tables.TRANSACTIONS })).toEqual([])
				expect(await executor.find({ table: Tables.TRANSACTION_CATEGORIES })).toEqual([])
				expect(await executor.find({ table: Tables.PLANNINGS })).toEqual([])
				expect(await executor.find({ table: Tables.RECURRENCES })).toEqual([])
				expect(await executor.find({ table: Tables.RECURRENCE_CATEGORIES })).toEqual([])

				deleteSpy.mockRestore()
			} finally {
				db.close()
			}
		})

		it("round-trips explicit offsets (+03:00, -03:00, Z) and multiple categories per transaction and recurrence", async () => {
			const { db, executor, unitOfWork } = createRealSqliteHarness()
			const fixedNow = () => new Date("2026-04-15T12:00:00.000Z")
			const service = new BackupService(executor, unitOfWork, fixedNow)

			try {
				const inputJson = JSON.stringify({
					format: "cash-fluence-backup",
					version: 1,
					exportedAt: "2026-04-15T15:00:00+03:00",
					data: {
						categories: [
							{ id: 1, name: "Alimentação", color: "emerald", monthlyLimit: 1000 },
							{ id: 2, name: "Trabalho", color: "blue", monthlyLimit: null },
						],
						transactions: [
							{
								id: 10,
								description: "Almoço corporativo",
								amount: 85.5,
								type: TransactionType.EXPENSE,
								createDate: "2026-04-10T09:00:00-03:00",
								dueDate: "2026-04-10T15:00:00+03:00",
								paymentDate: "2026-04-10T12:00:00.000Z",
								currentInstallment: null,
								installments: null,
								installmentCode: null,
								paymentMethod: "card",
								categoryId: null,
							},
						],
						transactionCategories: [
							{ transactionId: 10, categoryId: 2 },
							{ transactionId: 10, categoryId: 1 },
						],
						plannings: [],
						recurrences: [
							{
								id: 30,
								description: "Assinatura",
								amount: 49.9,
								type: TransactionType.EXPENSE,
								createDate: "2026-01-01T00:00:00-03:00",
								dueDate: "2026-01-10T06:00:00+03:00",
								nextExecutionDate: "2026-05-10T03:00:00.000Z",
								categoryId: null,
							},
						],
						recurrenceCategories: [
							{ recurrenceId: 30, categoryId: 2 },
							{ recurrenceId: 30, categoryId: 1 },
						],
					},
				})

				const summary = await service.importJson(inputJson)
				expect(summary).toEqual({
					categories: 2,
					transactions: 1,
					transactionCategories: 2,
					plannings: 0,
					recurrences: 1,
					recurrenceCategories: 2,
				})

				const exported = JSON.parse(await service.exportJson())
				expect(exported.data.transactions[0].createDate).toBe("2026-04-10T12:00:00.000Z")
				expect(exported.data.transactions[0].dueDate).toBe("2026-04-10T12:00:00.000Z")
				expect(exported.data.transactions[0].paymentDate).toBe("2026-04-10T12:00:00.000Z")
				expect(exported.data.recurrences[0].createDate).toBe("2026-01-01T03:00:00.000Z")
				expect(exported.data.recurrences[0].dueDate).toBe("2026-01-10T03:00:00.000Z")
				expect(exported.data.recurrences[0].nextExecutionDate).toBe("2026-05-10T03:00:00.000Z")

				// Deterministic composite key ordering (transactionId/recurrenceId ASC, categoryId ASC)
				expect(exported.data.transactionCategories).toEqual([
					{ transactionId: 10, categoryId: 1 },
					{ transactionId: 10, categoryId: 2 },
				])
				expect(exported.data.recurrenceCategories).toEqual([
					{ recurrenceId: 30, categoryId: 1 },
					{ recurrenceId: 30, categoryId: 2 },
				])
			} finally {
				db.close()
			}
		})

		it("rolls back completely via real SQLite transaction when mid-import insert fails after all deletes", async () => {
			const { db, executor, unitOfWork } = createRealSqliteHarness()

			try {
				await executor.save({
					table: Tables.CATEGORIES,
					data: { id: 1, name: "Original", color: "teal", monthlyLimit: 500 },
				})
				await executor.save({
					table: Tables.TRANSACTIONS,
					data: {
						id: 10,
						description: "Transação original",
						amount: 42,
						type: TransactionType.EXPENSE,
						createDate: dayjs("2026-04-01T00:00:00.000Z"),
						dueDate: dayjs("2026-04-02T00:00:00.000Z"),
						paymentDate: null,
						currentInstallment: null,
						installments: null,
						installmentCode: null,
						paymentMethod: null,
						categoryId: null,
					},
				})
				await executor.save({
					table: Tables.TRANSACTION_CATEGORIES,
					data: { transactionId: 10, categoryId: 1 },
				})
				await executor.save({
					table: Tables.PLANNINGS,
					data: { id: 20, amount: 500, categoryId: 1, month: 4, year: 2026 },
				})
				await executor.save({
					table: Tables.RECURRENCES,
					data: {
						id: 30,
						description: "Recorrência original",
						amount: 100,
						type: TransactionType.INCOME,
						createDate: dayjs("2026-01-01T00:00:00.000Z"),
						dueDate: dayjs("2026-01-05T00:00:00.000Z"),
						nextExecutionDate: dayjs("2026-05-05T00:00:00.000Z"),
						categoryId: null,
					},
				})
				await executor.save({
					table: Tables.RECURRENCE_CATEGORIES,
					data: { recurrenceId: 30, categoryId: 1 },
				})

				let saveCount = 0
				const failingUnitOfWork: UnitOfWork<BackupTransactionalScope> = {
					run: (work) =>
						unitOfWork.run(async ({ tx }) =>
							work({
								tx: {
									...tx,
									save: async (options) => {
										saveCount++
										if (saveCount === 3) {
											throw new Error("Simulated mid-import SQLite failure after deletes")
										}
										return tx.save(options)
									},
								},
							})
						),
				}

				const service = new BackupService(executor, failingUnitOfWork)
				const replacementBackup = JSON.stringify({
					format: "cash-fluence-backup",
					version: 1,
					exportedAt: "2026-04-15T12:00:00.000Z",
					data: {
						categories: [{ id: 99, name: "Substituta", color: "rose", monthlyLimit: null }],
						transactions: [
							{
								id: 990,
								description: "Nova transação",
								amount: 100,
								type: TransactionType.INCOME,
								createDate: "2026-04-01T00:00:00.000Z",
								dueDate: "2026-04-01T00:00:00.000Z",
								paymentDate: null,
								currentInstallment: null,
								installments: null,
								installmentCode: null,
								paymentMethod: null,
								categoryId: null,
							},
						],
						transactionCategories: [{ transactionId: 990, categoryId: 99 }],
						plannings: [],
						recurrences: [],
						recurrenceCategories: [],
					},
				})

				await expect(service.importJson(replacementBackup)).rejects.toThrow(
					"Simulated mid-import SQLite failure after deletes"
				)

				// Every prior row across all 6 tables must remain 100% intact after SQLite ROLLBACK
				expect(await executor.find({ table: Tables.CATEGORIES })).toMatchObject([
					{ id: 1, name: "Original", color: "teal", monthlyLimit: 500 },
				])
				const txs = await executor.find<{ id: number; description: string }>({ table: Tables.TRANSACTIONS })
				expect(txs).toHaveLength(1)
				expect(txs[0].id).toBe(10)
				expect(txs[0].description).toBe("Transação original")
				expect(await executor.find({ table: Tables.TRANSACTION_CATEGORIES })).toEqual([
					{ transactionId: 10, categoryId: 1 },
				])
				expect(await executor.find({ table: Tables.PLANNINGS })).toMatchObject([
					{ id: 20, amount: 500, categoryId: 1, month: 4, year: 2026 },
				])
				const recs = await executor.find<{ id: number; description: string }>({ table: Tables.RECURRENCES })
				expect(recs).toHaveLength(1)
				expect(recs[0].id).toBe(30)
				expect(recs[0].description).toBe("Recorrência original")
				expect(await executor.find({ table: Tables.RECURRENCE_CATEGORIES })).toEqual([
					{ recurrenceId: 30, categoryId: 1 },
				])
			} finally {
				db.close()
			}
		})
	})
})
