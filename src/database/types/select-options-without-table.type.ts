import { SelectOptions } from "../interfaces/select-options.interface"

export type SelectOptionsWithoutTable<TEntity> = Omit<SelectOptions<TEntity>, "table">
