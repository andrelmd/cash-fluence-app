import { Category } from "../categories/entities/category.model"
import { Planning } from "../plannings/entities/planning.model"
import { TransactionType } from "../transactions/constants/transaction-type.constants"
import { Transaction } from "../transactions/entities/transaction.model"
import { Color } from "../types/color.type"

export type CategoryBudgetSource = "planning" | "limit" | null

export interface CategoryExpenseSummary {
	categoryId: number | null
	name: string
	color: Color
	planned: number | null
	plannedSource: CategoryBudgetSource
	projected: number
	realized: number
	percentage: number | null
	remaining: number | null
	exceededAmount: number
}

interface CategoryActivity {
	projected: number
	realized: number
}

const UNCATEGORIZED_NAME = "Sem categoria"
const FALLBACK_CATEGORY_COLOR: Color = "blue"

const createActivity = (): CategoryActivity => ({ projected: 0, realized: 0 })

const buildSummary = (
	category: { id: number | null; name: string; color: Color },
	activity: CategoryActivity,
	planned: number | null,
	plannedSource: CategoryBudgetSource
): CategoryExpenseSummary => {
	const percentage = planned !== null && planned > 0 ? (activity.projected / planned) * 100 : null
	const remaining = planned !== null ? planned - activity.projected : null

	return {
		categoryId: category.id,
		name: category.name,
		color: category.color,
		planned,
		plannedSource,
		projected: activity.projected,
		realized: activity.realized,
		percentage,
		remaining,
		exceededAmount: remaining !== null && remaining < 0 ? Math.abs(remaining) : 0,
	}
}

const addToActivity = (activity: CategoryActivity, transaction: Transaction) => {
	activity.projected += transaction.amount
	if (transaction.paymentDate) {
		activity.realized += transaction.amount
	}
}

export const calculateCategoryExpenses = (
	transactions: Transaction[] = [],
	categories: Category[] = [],
	plannings: Planning[] = []
): CategoryExpenseSummary[] => {
	const categoriesById = new Map<number, Category>()
	for (const category of categories) {
		if (category.id !== undefined) categoriesById.set(category.id, category)
	}

	const activityById = new Map<number, CategoryActivity>()
	const uncategorizedActivity = createActivity()

	for (const transaction of transactions) {
		if (transaction.type !== TransactionType.EXPENSE) continue

		const knownCategoryIds = new Set(transaction.categoryIds.filter((id) => categoriesById.has(id)))

		if (knownCategoryIds.size === 0) {
			addToActivity(uncategorizedActivity, transaction)
			continue
		}

		for (const categoryId of knownCategoryIds) {
			const activity = activityById.get(categoryId) ?? createActivity()
			addToActivity(activity, transaction)
			activityById.set(categoryId, activity)
		}
	}

	const planningByCategoryId = new Map<number, number>()
	for (const planning of plannings) {
		planningByCategoryId.set(planning.categoryId, planning.amount)
	}

	const summaries = categories.map((category) => {
		const categoryId = category.id ?? null
		const activity = (categoryId !== null ? activityById.get(categoryId) : undefined) ?? createActivity()
		const planningAmount = categoryId !== null ? planningByCategoryId.get(categoryId) : undefined
		const monthlyLimit = category.monthlyLimit && category.monthlyLimit > 0 ? category.monthlyLimit : null
		const planned = planningAmount ?? monthlyLimit
		const plannedSource: CategoryBudgetSource =
			planningAmount !== undefined ? "planning" : monthlyLimit !== null ? "limit" : null

		return buildSummary(
			{ id: categoryId, name: category.name, color: category.color },
			activity,
			planned,
			plannedSource
		)
	})

	if (uncategorizedActivity.projected > 0 || uncategorizedActivity.realized > 0) {
		summaries.push(
			buildSummary(
				{ id: null, name: UNCATEGORIZED_NAME, color: FALLBACK_CATEGORY_COLOR },
				uncategorizedActivity,
				null,
				null
			)
		)
	}

	return summaries.sort((a, b) => b.projected - a.projected || a.name.localeCompare(b.name))
}
