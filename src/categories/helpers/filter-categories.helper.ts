import { Category } from "../entities/category.model"

function normalize(value: string): string {
	return value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.trim()
		.toLocaleLowerCase("pt-BR")
}

export function filterCategories(categories: Category[] | null | undefined, search: string): Category[] {
	if (!categories) return []

	const normalizedSearch = normalize(search)
	if (!normalizedSearch) return categories

	return categories.filter((category) => normalize(category.name).includes(normalizedSearch))
}
