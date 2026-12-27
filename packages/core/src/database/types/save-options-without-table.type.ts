import { SaveOptions } from "../interfaces/save-options.interface"

export type SaveOptionsWithoutTable<TEntity> = Omit<SaveOptions<TEntity>, "table">
