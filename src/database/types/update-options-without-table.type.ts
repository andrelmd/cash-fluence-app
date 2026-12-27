import { UpdateOptions } from "../interfaces/update-options.interface"

export type UpdateOptionsWithoutTable<TEntity> = Omit<UpdateOptions<TEntity>, "table">
