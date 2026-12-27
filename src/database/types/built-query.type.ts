import { QueryParameter } from "./query-parameter.type"

export type BuiltQuery = {
	query: string
	values: QueryParameter[]
}
