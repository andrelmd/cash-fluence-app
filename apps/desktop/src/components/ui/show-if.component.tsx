interface ShowIfProps<TValue> {
	value: TValue
	option: any
	children: React.ReactNode
}

export const ShowIf = <TValue,>({ value, children, option }: ShowIfProps<TValue>) => {
	if (option !== value) return null
	return <>{children}</>
}
