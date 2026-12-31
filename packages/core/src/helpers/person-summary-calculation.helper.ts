import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"

export const UNASSIGNED_PERSON_KEY = "__unassigned__"

export interface PersonSummaryItem {
	key: string
	name: string
	isUnassigned: boolean
	income: number
	expense: number
	count: number
	/** Positive means this person paid more than their equal share (should receive); negative means should pay. */
	splitDifference: number | null
}

export interface PersonSummaryResult {
	items: PersonSummaryItem[]
	hasAssignedPeople: boolean
	assignedPeopleCount: number
	totalAssignedExpense: number
	fairSharePerPerson: number | null
}

export function extractUniquePeople(transactions: Transaction[] | undefined | null): string[] {
	if (!transactions) return []
	const set = new Set<string>()
	for (const tx of transactions) {
		const trimmed = tx.createdBy?.trim()
		if (trimmed) {
			set.add(trimmed)
		}
	}
	return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"))
}

export function calculatePersonSummary(transactions: Transaction[] | undefined | null): PersonSummaryResult {
	if (!transactions || transactions.length === 0) {
		return {
			items: [],
			hasAssignedPeople: false,
			assignedPeopleCount: 0,
			totalAssignedExpense: 0,
			fairSharePerPerson: null,
		}
	}

	const map = new Map<
		string,
		{ name: string; isUnassigned: boolean; income: number; expense: number; count: number }
	>()

	for (const tx of transactions) {
		const trimmed = tx.createdBy?.trim()
		const key = trimmed || UNASSIGNED_PERSON_KEY
		const entry = map.get(key) ?? {
			name: trimmed || "Sem pessoa",
			isUnassigned: !trimmed,
			income: 0,
			expense: 0,
			count: 0,
		}

		if (tx.type === TransactionType.INCOME) {
			entry.income += tx.amount
		} else {
			entry.expense += tx.amount
		}
		entry.count += 1
		map.set(key, entry)
	}

	const assignedEntries = Array.from(map.entries()).filter(([, entry]) => !entry.isUnassigned)
	const assignedPeopleCount = assignedEntries.length
	const totalAssignedExpense = assignedEntries.reduce((sum, [, entry]) => sum + entry.expense, 0)
	const fairSharePerPerson = assignedPeopleCount >= 2 ? totalAssignedExpense / assignedPeopleCount : null

	const items: PersonSummaryItem[] = Array.from(map.entries())
		.sort(([, a], [, b]) => {
			if (a.isUnassigned !== b.isUnassigned) return a.isUnassigned ? 1 : -1
			return b.expense - a.expense || a.name.localeCompare(b.name, "pt-BR")
		})
		.map(([key, entry]) => ({
			key,
			name: entry.name,
			isUnassigned: entry.isUnassigned,
			income: entry.income,
			expense: entry.expense,
			count: entry.count,
			splitDifference:
				!entry.isUnassigned && fairSharePerPerson !== null ? entry.expense - fairSharePerPerson : null,
		}))

	return {
		items,
		hasAssignedPeople: assignedPeopleCount > 0,
		assignedPeopleCount,
		totalAssignedExpense,
		fairSharePerPerson,
	}
}
