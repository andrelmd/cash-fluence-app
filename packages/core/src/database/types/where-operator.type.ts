import { SqlOperators } from "../constants/sql-operators.constants"

type ComparisonOperator = Exclude<SqlOperators, SqlOperators.BETWEEN | SqlOperators.IS_NULL>

export type WhereOperator<TValue = unknown> =
	| { operator: ComparisonOperator; value: TValue }
	| { operator: SqlOperators.BETWEEN; value: [TValue, TValue] }
	| { operator: SqlOperators.IS_NULL; value?: undefined }
