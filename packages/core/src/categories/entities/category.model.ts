import { Color } from "../../types/color.type"

export class Category {
	id?: number
	name: string
	color: Color
	monthlyLimit?: number | null
	syncId?: string
	updatedAtHlc?: string

	constructor({
		id,
		name,
		color,
		monthlyLimit,
		syncId,
		updatedAtHlc,
	}: {
		id?: number
		name: string
		color: Color
		monthlyLimit?: number | null
		syncId?: string
		updatedAtHlc?: string
	}) {
		this.id = id
		this.name = name
		this.color = color
		this.monthlyLimit = monthlyLimit
		this.syncId = syncId
		this.updatedAtHlc = updatedAtHlc
	}
}
