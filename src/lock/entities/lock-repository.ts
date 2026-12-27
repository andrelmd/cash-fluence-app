import { QueryResult } from "@tauri-apps/plugin-sql"
import { Tables } from "../../database/constants/tables.constants"
import { DatabaseService } from "../../database/interfaces/database-service.interface"
import { RepositoryDelete } from "../../database/interfaces/repository-delete.interface"
import { RepositoryUpsert } from "../../database/interfaces/repository-upsert.interface"
import { DeleteOptionsWithoutTable } from "../../database/types/delete-options-without-table.type"
import { UpsertOptionsWithoutTable } from "../../database/types/upsert-options-without-table.type"
import { Lock } from "./lock.model"

export class LockRepository implements RepositoryUpsert<Lock>, RepositoryDelete<Lock> {
	constructor(
		private readonly source: DatabaseService,
		private readonly table: Tables
	) {}

	async upsert(options: UpsertOptionsWithoutTable<Lock>): Promise<QueryResult> {
		return await this.source.upsert<Lock>({ table: this.table, ...options })
	}

	delete(options: DeleteOptionsWithoutTable<Lock>): Promise<void> {
		return this.source.delete({ table: this.table, ...options })
	}
}
