import { Color } from "../../types/color.type"

export class Category {
	id?: number
	name: string
	color: Color
	monthlyLimit?: number | null

	constructor({
		id,
		name,
		color,
		monthlyLimit,
	}: {
		id?: number
		name: string
		color: Color
		monthlyLimit?: number | null
	}) {
		this.id = id
		this.name = name
		this.color = color
		this.monthlyLimit = monthlyLimit
	}
}
