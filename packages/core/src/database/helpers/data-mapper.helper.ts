import dayjs from "dayjs"
import { camelCaseToSnakeCase } from "../../utils/camel-case-to-snake-case.util"
import { snakeCaseToCamelCase } from "../../utils/snake-case-to-camel-case.util"
import { QueryParameter } from "../types/query-parameter.type"

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/

export class DataMapper {
	transformToEntity<TEntity>(rawEntity: Record<string, unknown>): TEntity {
		const entity = {} as TEntity

		for (const [key, rawValue] of Object.entries(rawEntity)) {
			const camelCaseKey = snakeCaseToCamelCase(key) as keyof TEntity
			entity[camelCaseKey] = this.deserializeValue(rawValue) as TEntity[keyof TEntity]
		}

		return entity
	}

	toColumnName(field: string): string {
		return camelCaseToSnakeCase(field)
	}

	serializeValue(value: unknown): QueryParameter {
		if (dayjs.isDayjs(value) || value instanceof Date) {
			return value.toISOString()
		}

		if (typeof value === "string" || typeof value === "number" || typeof value === "boolean" || value === null) {
			return value
		}

		throw new Error(`Unsupported SQL value: ${typeof value}`)
	}

	private deserializeValue(value: unknown): unknown {
		if (typeof value === "string" && ISO_DATE_REGEX.test(value)) {
			return dayjs(value)
		}

		return value
	}
}
