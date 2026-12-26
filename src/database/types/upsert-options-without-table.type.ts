import { IUpsertOptions } from "../interfaces/upsert-options.interface"

export type TUpsertOptionsWithoutTable<TEntity> = Omit<IUpsertOptions<TEntity>, "table">
