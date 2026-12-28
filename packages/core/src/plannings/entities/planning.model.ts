export class Planning {
	id?: number
	amount: number
	categoryId: number
	month: number
	year: number
	syncId?: string
	updatedAtHlc?: string

	constructor({
		amount,
		categoryId,
		month,
		year,
		id,
		syncId,
		updatedAtHlc,
	}: {
		amount: number
		categoryId: number
		month: number
		year: number
		id?: number
		syncId?: string
		updatedAtHlc?: string
	}) {
		this.amount = amount
		this.categoryId = categoryId
		this.month = month
		this.year = year
		this.id = id
		this.syncId = syncId
		this.updatedAtHlc = updatedAtHlc
	}
}
