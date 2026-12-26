import dayjs from "dayjs"
import { camelCaseToSnakeCase } from "../../utils/camel-case-to-snake-case.util"
import { snakeCaseToCamelCase } from "../../utils/snake-case-to-camel-case.util"

export class DataMapper {
	private dateRegex = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z/

	transformToEntity<TEntity>(rawEntity: Record<string, any>): TEntity {
		const entity = {} as TEntity

		for (const key in rawEntity) {
			if (Object.prototype.hasOwnProperty.call(rawEntity, key)) {
				const camelCaseKey = snakeCaseToCamelCase(key) as keyof TEntity
				let value = rawEntity[key]

				if (typeof value === "string" && this.dateRegex.test(value)) {
					value = dayjs(value)
				}

				entity[camelCaseKey] = value
			}
		}
		return entity
	}

	transformToRaw<TData>(entity?: TData): Record<string, any> {
		const rawEntity = {} as Record<string, any>
		if (!entity) return rawEntity

		for (const key in entity) {
			if (Object.prototype.hasOwnProperty.call(entity, key)) {
				// Tratar $or especialmente - processar cada condição no array
				if (key === "$or" && Array.isArray(entity[key])) {
					rawEntity["$or"] = (entity[key] as any[]).map((condition) => this.transformToRaw(condition))
				} else {
					const snakeCaseKey = camelCaseToSnakeCase(key)
					let value = entity[key as keyof TData]
					rawEntity[snakeCaseKey] = value
				}
			}
		}
		return rawEntity
	}
}
