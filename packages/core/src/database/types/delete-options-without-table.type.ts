import { DeleteOptions } from "../interfaces/delete-options.interface"

export type DeleteOptionsWithoutTable<TEntity> = Omit<DeleteOptions<TEntity>, "table">
