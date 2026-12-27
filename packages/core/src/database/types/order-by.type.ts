export type OrderBy<TEntity> = {
	[key in keyof Partial<TEntity>]: "asc" | "desc"
}
