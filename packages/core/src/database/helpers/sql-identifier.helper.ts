const SQL_IDENTIFIER_REGEX = /^[a-z_][a-z0-9_]*$/i

export function assertSqlIdentifier(identifier: string, label: string): string {
	if (!SQL_IDENTIFIER_REGEX.test(identifier)) {
		throw new Error(`Invalid SQL ${label}: ${identifier}`)
	}

	return identifier
}
