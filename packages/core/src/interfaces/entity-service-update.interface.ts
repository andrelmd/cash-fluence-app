export interface EntityServiceUpdate<TEntity> {
	update(entity: Partial<TEntity>): Promise<TEntity>
}
