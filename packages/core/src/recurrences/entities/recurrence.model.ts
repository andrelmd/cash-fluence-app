import dayjs, { Dayjs } from "dayjs"
import { TransactionType } from "../../transactions/constants/transaction-type.constants"
import { getNextExecutionDate } from "../helpers/recurrence-schedule.helper"

export class Recurrence {
	id: number | null
	description: string
	amount: number
	type: TransactionType
	createDate: Dayjs
	dueDate: Dayjs
	nextExecutionDate: Dayjs
	categoryIds: number[]
	createdBy: string | null
	syncId?: string
	updatedAtHlc?: string

	constructor({
		amount,
		createDate = dayjs(),
		dueDate,
		type,
		description,
		categoryIds = [],
		id = null,
		nextExecutionDate = getNextExecutionDate(dayjs()),
		createdBy = null,
		syncId,
		updatedAtHlc,
	}: {
		amount: number
		dueDate: Dayjs
		type: TransactionType
		description: string
		categoryIds?: number[]
		id?: number | null
		createDate?: Dayjs
		nextExecutionDate?: Dayjs
		createdBy?: string | null
		syncId?: string
		updatedAtHlc?: string
	}) {
		this.id = id
		this.amount = amount
		this.createDate = createDate
		this.type = type
		this.description = description
		this.categoryIds = categoryIds
		this.dueDate = dueDate.startOf("day")
		this.nextExecutionDate = nextExecutionDate.startOf("day")
		this.createdBy = createdBy?.trim() || null
		this.syncId = syncId
		this.updatedAtHlc = updatedAtHlc
	}
}
