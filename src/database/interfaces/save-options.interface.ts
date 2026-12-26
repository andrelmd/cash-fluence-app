export interface SaveOptions<TEntity> {
	table: string
	data: Partial<TEntity>
	primaryKeys?: string[]
}
