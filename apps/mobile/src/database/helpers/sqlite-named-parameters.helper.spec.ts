import { toSqliteNamedParameters } from "./sqlite-named-parameters.helper"

describe("toSqliteNamedParameters", () => {
	it("returns an empty object when values is empty", () => {
		expect(toSqliteNamedParameters([])).toEqual({})
	})

	it("maps positional query parameters to 1-indexed $N named parameters", () => {
		expect(toSqliteNamedParameters(["Mercado", 42.5, true, null])).toEqual({
			$1: "Mercado",
			$2: 42.5,
			$3: true,
			$4: null,
		})
	})
})
