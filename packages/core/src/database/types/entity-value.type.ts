export type EntityValue<TEntity> = NonNullable<Exclude<TEntity[keyof TEntity], readonly unknown[]>> | null
