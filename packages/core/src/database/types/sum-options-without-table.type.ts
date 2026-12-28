import { SumOptions } from "../interfaces/sum-options.interface"

export type SumOptionsWithoutTable<TEntity> = Omit<SumOptions<TEntity>, "table">
