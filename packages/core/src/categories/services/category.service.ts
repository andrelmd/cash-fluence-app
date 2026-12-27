import { EntityServiceDelete } from "../../interfaces/entity-service-delete.interface"
import { EntityServiceGetAll } from "../../interfaces/entity-service-get-all.interface"
import { EntityServiceSave } from "../../interfaces/entity-service-save.interface"
import { EntityServiceUpdate } from "../../interfaces/entity-service-update.interface"
import { Category } from "../entities/category.model"
import { CategoryRepository } from "../entities/category-repository"

export class CategoryService
	implements
		EntityServiceGetAll<Category>,
		EntityServiceSave<Category>,
		EntityServiceUpdate<Category>,
		EntityServiceDelete<Category>
{
	private repository: CategoryRepository

	constructor(repository: CategoryRepository) {
		this.repository = repository
	}

	async getAll() {
		return this.repository.getMany()
	}

	async save(category: Category) {
		const result = await this.repository.save({ data: category })
		const newCategory = await this.repository.getOne({ where: { id: result.lastInsertId } })

		if (!newCategory) {
			throw new Error("Category not found")
		}

		return newCategory
	}

	async update(category: Category) {
		if (!category.id) throw new Error("Category id is required")
		await this.repository.update({ data: { ...category, id: undefined }, where: { id: category.id } })
		const updatedCategory = await this.repository.getOne({ where: { id: category.id } })

		if (!updatedCategory) {
			throw new Error("Category not found")
		}

		return updatedCategory
	}

	async delete(category: Category) {
		await this.repository.delete({ where: { id: category.id } })
	}

	async getById(id: number) {
		return this.repository.getOne({ where: { id } })
	}
}
