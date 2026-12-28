export interface EntityServiceSave<TEntity> {
	save(entity: TEntity): Promise<TEntity>
}
