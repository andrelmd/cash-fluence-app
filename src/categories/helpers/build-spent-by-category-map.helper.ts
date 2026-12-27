import { CategoryExpenseSummary } from "../../helpers/category-expense-calculation.helper"

export function buildSpentByCategoryMap(data: CategoryExpenseSummary[]): Map<number, number> {
	const map = new Map<number, number>()

	for (const item of data) {
		if (item.categoryId !== null) {
			map.set(item.categoryId, item.projected)
		}
	}

	return map
}
