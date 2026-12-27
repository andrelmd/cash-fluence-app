import { type SelectFieldOptions } from "@cash-fluence/core"
import {
	useFetchFirstYearTransaction,
	useFetchLastYearTransaction,
	usePeriodFilterContext,
} from "@cash-fluence/core/react"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { ChevronLeft, ChevronRight } from "lucide-react-native"
import { useMemo } from "react"
import { Text, View } from "react-native"
import { Button } from "./button.component"
import { SelectSheet } from "./select-sheet.component"

export const DateFilter = () => {
	const { month, setMonth, year, setYear, navigateToNextMonth, navigateToPreviousMonth } = usePeriodFilterContext()

	const { data: firstYear } = useFetchFirstYearTransaction()
	const { data: lastYear } = useFetchLastYearTransaction()

	const monthOptions: SelectFieldOptions[] = useMemo(
		() =>
			Array.from({ length: 12 }, (_, index) => ({
				label: dayjs().locale("pt-br").month(index).format("MMMM"),
				value: String(index),
			})),
		[]
	)

	const yearOptions: SelectFieldOptions[] = useMemo(() => {
		const latestYear = lastYear || dayjs().year()
		const minYear = firstYear ?? latestYear

		const startYear = Math.min(minYear, year)
		const endYear = Math.max(latestYear, year)

		return Array.from({ length: endYear - startYear + 1 }, (_, index) => {
			const optionYear = startYear + index
			return {
				label: String(optionYear),
				value: String(optionYear),
			}
		})
	}, [firstYear, lastYear, year])

	return (
		<View className="flex-row items-center gap-1">
			<Button variant="ghost" size="icon-sm" accessibilityLabel="Mês anterior" onPress={navigateToPreviousMonth}>
				<ChevronLeft size={16} color="#737373" />
			</Button>

			<View className="flex-row items-center gap-1">
				<SelectSheet
					value={String(month)}
					options={monthOptions}
					onValueChange={(value) => setMonth(Number(value))}
					placeholder="Mês"
					sheetTitle="Selecionar mês"
					accessibilityLabel="Selecionar mês"
					capitalizeValue
					triggerClassName="min-h-8 border-0 bg-transparent px-1.5 py-1"
				/>

				<Text className="text-sm text-muted-foreground">/</Text>

				<SelectSheet
					value={String(year)}
					options={yearOptions}
					onValueChange={(value) => setYear(Number(value))}
					placeholder="Ano"
					sheetTitle="Selecionar ano"
					accessibilityLabel="Selecionar ano"
					triggerClassName="min-h-8 border-0 bg-transparent px-1.5 py-1"
				/>
			</View>

			<Button variant="ghost" size="icon-sm" accessibilityLabel="Próximo mês" onPress={navigateToNextMonth}>
				<ChevronRight size={16} color="#737373" />
			</Button>
		</View>
	)
}
