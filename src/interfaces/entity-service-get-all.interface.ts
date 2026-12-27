export interface EntityServiceGetAll<TEntity> {
	getAll(): Promise<TEntity[]>
}
