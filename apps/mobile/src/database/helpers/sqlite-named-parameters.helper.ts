import { QueryParameter } from "@cash-fluence/core"
import type { SQLiteBindParams, SQLiteBindValue } from "expo-sqlite"

export function toSqliteNamedParameters(values: QueryParameter[]): SQLiteBindParams {
	const params: Record<string, SQLiteBindValue> = {}

	for (let index = 0; index < values.length; index += 1) {
		params[`$${index + 1}`] = values[index]
	}

	return params
}
