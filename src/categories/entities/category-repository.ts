import { QueryResult } from "@tauri-apps/plugin-sql"
import { Tables } from "../../database/constants/tables.constants"
import { IDatabaseService } from "../../database/interfaces/database-service.interface"
import { IRepositoryDelete } from "../../database/interfaces/repository-delete.interface"
import { IRepositoryGetMany } from "../../database/interfaces/repository-get-many.interface"
import { IRepositoryGetOne } from "../../database/interfaces/repository-get-one.interface"
import { IRepositorySave } from "../../database/interfaces/repository-save.interface"
import { IRepositoryUpdate } from "../../database/interfaces/repository-update.interface"
import { TDeleteOptionsWithoutTable } from "../../database/types/delete-options-without-table.type"
import { TSaveOptionsWithoutTable } from "../../database/types/save-options-without-table.type"
import { TSelectOptionsWithoutTable } from "../../database/types/select-options-without-table.type"
import { TUpdateOptionsWithoutTable } from "../../database/types/update-options-without-table.type"
import { Category } from "./category.model"

export class CategoryRepository
	implements
		IRepositoryDelete<Category>,
		IRepositoryGetMany<Category>,
		IRepositoryGetOne<Category>,
		IRepositorySave<Category>,
		IRepositoryUpdate<Category>
{
	constructor(
		private readonly source: IDatabaseService,
		private readonly table: Tables
	) {}

	getOne(options: TSelectOptionsWithoutTable<Category>): Promise<Category | null> {
		return this.source.findOne<Category>({ table: this.table, ...options })
	}
	getMany(options: TSelectOptionsWithoutTable<Category> = {}): Promise<Category[]> {
		return this.source.find<Category>({ table: this.table, ...options })
	}
	save(options: TSaveOptionsWithoutTable<Category>): Promise<QueryResult> {
		return this.source.save({ table: this.table, ...options })
	}
	update(options: TUpdateOptionsWithoutTable<Category>): Promise<QueryResult> {
		return this.source.update({ table: this.table, ...options })
	}
	delete(options: TDeleteOptionsWithoutTable<Category>): Promise<void> {
		return this.source.delete({ table: this.table, ...options })
	}
}
