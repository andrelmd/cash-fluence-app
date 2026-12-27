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
import { Planning } from "./planning.model"

export class PlanningRepository
	implements
		RepositoryGetOne<Planning>,
		RepositoryGetMany<Planning>,
		RepositorySave<Planning>,
		RepositoryUpdate<Planning>,
		RepositoryDelete<Planning>
{
	constructor(
		private readonly source: DatabaseExecutor,
		private readonly table: Tables
	) {}

	delete(options: DeleteOptionsWithoutTable<Planning>): Promise<void> {
		return this.source.delete({ table: this.table, ...options })
	}

	getOne(options: SelectOptionsWithoutTable<Planning>): Promise<Planning | null> {
		return this.source.findOne<Planning>({ table: this.table, ...options })
	}

	save(options: SaveOptionsWithoutTable<Planning>): Promise<MutationResult> {
		return this.source.save({ table: this.table, ...options })
	}

	update(options: UpdateOptionsWithoutTable<Planning>): Promise<MutationResult> {
		return this.source.update({ table: this.table, ...options })
	}

	getMany(options?: SelectOptionsWithoutTable<Planning>): Promise<Planning[]> {
		return this.source.find<Planning>({ table: this.table, ...options })
	}
}
