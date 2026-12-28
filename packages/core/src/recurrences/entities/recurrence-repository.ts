import { Tables } from "../../database/constants/tables.constants"
import { DatabaseExecutor } from "../../database/interfaces/database-executor.interface"
import { MutationResult } from "../../database/interfaces/mutation-result.interface"
import { RepositoryDelete } from "../../database/interfaces/repository-delete.interface"
import { RepositoryGetMany } from "../../database/interfaces/repository-get-many.interface"
import { RepositoryGetOne } from "../../database/interfaces/repository-get-one.interface"
import { RepositorySave } from "../../database/interfaces/repository-save.interface"
import { RepositoryUpdate } from "../../database/interfaces/repository-update.interface"
import { DeleteOptionsWithoutTable } from "../../database/types/delete-options-without-table.type"
import { SaveOptionsWithoutTable } from "../../database/types/save-options-without-table.type"
import { SelectOptionsWithoutTable } from "../../database/types/select-options-without-table.type"
import { UpdateOptionsWithoutTable } from "../../database/types/update-options-without-table.type"
import { Recurrence } from "./recurrence.model"

interface RecurrenceCategoryLink {
	recurrenceId: number
	categoryId: number
}

export class RecurrenceRepository
	implements
		RepositoryDelete<Recurrence>,
		RepositoryGetMany<Recurrence>,
		RepositoryGetOne<Recurrence>,
		RepositorySave<Recurrence>,
		RepositoryUpdate<Recurrence>
{
	constructor(
		private readonly source: DatabaseExecutor,
		private readonly table: Tables
	) {}

	async save(entity: SaveOptionsWithoutTable<Recurrence>): Promise<MutationResult> {
		const { categoryIds, ...recurrenceData } = entity.data
		const result = await this.source.save({ table: this.table, data: recurrenceData as Recurrence })

		if (categoryIds && categoryIds.length > 0) {
			await Promise.all(
				categoryIds.map((categoryId) =>
					this.source.save<RecurrenceCategoryLink>({
						table: Tables.RECURRENCE_CATEGORIES,
						data: { recurrenceId: result.lastInsertId, categoryId },
					})
				)
			)
		}

		return result
	}

	async update(options: UpdateOptionsWithoutTable<Recurrence>): Promise<MutationResult> {
		const { categoryIds, ...recurrenceData } = options.data
		const result = await this.source.update({
			table: this.table,
			data: recurrenceData as Recurrence,
			where: options.where,
		})

		const recurrenceId = options.where?.id as number
		if (recurrenceId && categoryIds !== undefined) {
			await this.source.delete<RecurrenceCategoryLink>({
				table: Tables.RECURRENCE_CATEGORIES,
				where: { recurrenceId },
			})

			await Promise.all(
				categoryIds.map((categoryId) =>
					this.source.save<RecurrenceCategoryLink>({
						table: Tables.RECURRENCE_CATEGORIES,
						data: { recurrenceId, categoryId },
					})
				)
			)
		}

		return result
	}

	delete(options: DeleteOptionsWithoutTable<Recurrence>): Promise<void> {
		return this.source.delete({ table: this.table, ...options })
	}

	async getMany(options?: SelectOptionsWithoutTable<Recurrence>): Promise<Recurrence[]> {
		const recurrences = await this.source.find<Recurrence>({ table: this.table, ...options })
		const recurrenceIds = recurrences.map((recurrence) => recurrence.id).filter((id): id is number => id !== null)

		if (recurrenceIds.length === 0) {
			return recurrences.map((recurrence) => new Recurrence({ ...recurrence, categoryIds: [] }))
		}

		const categories = await this.source.find<{ recurrenceId: number; categoryId: number }>({
			table: Tables.RECURRENCE_CATEGORIES,
			where: { recurrenceId: recurrenceIds },
		})

		return recurrences.map((recurrence) => {
			return new Recurrence({
				...recurrence,
				categoryIds: categories
					.filter((category) => category.recurrenceId === recurrence.id)
					.map((category) => category.categoryId),
			})
		})
	}

	async getOne(options: SelectOptionsWithoutTable<Recurrence>): Promise<Recurrence | null> {
		const recurrence = await this.source.findOne<Recurrence>({ table: this.table, ...options })

		if (!recurrence) return null

		const categories = await this.source.find<{ recurrenceId: number; categoryId: number }>({
			table: Tables.RECURRENCE_CATEGORIES,
			where: { recurrenceId: recurrence.id! },
		})

		return new Recurrence({
			...recurrence,
			categoryIds: categories.map((category) => category.categoryId),
		})
	}
}
