import { UpsertOptions } from "../interfaces/upsert-options.interface"

export type UpsertOptionsWithoutTable<TEntity> = Omit<UpsertOptions<TEntity>, "table">
