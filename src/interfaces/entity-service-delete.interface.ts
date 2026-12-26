export interface EntityServiceDelete<TEntity> {
	delete(entity: TEntity): Promise<void>
}
