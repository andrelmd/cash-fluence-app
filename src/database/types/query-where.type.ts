import { QueryParameter } from "./query-parameter.type"

export type QueryWhere = {
	clause: string
	values: QueryParameter[]
}
