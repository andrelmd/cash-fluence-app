import { formatCompactCurrency, formatCurrency } from "@/utils/format-currency.util"
import dayjs, { Dayjs } from "dayjs"
import { useMemo, useState } from "react"
import { Area, AreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts"
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../../components/ui/card.component"
import {
	ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "../../components/ui/chart.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { ToggleGroup, ToggleGroupItem } from "../../components/ui/toggle-group.component"
import { DailyBalancePoint } from "../../helpers/daily-series-calculation.helper"
import { useDelayedLoading } from "../../hooks/use-delayed-loading.hook"

type ChartMode = "balance" | "result"

interface BalanceChartProps {
	date: Dayjs
	balanceSeries: DailyBalancePoint[]
	resultSeries: DailyBalancePoint[]
	openingBalance: number
	isLoading?: boolean
}

const getChartConfig = (mode: ChartMode): ChartConfig => ({
	realized: {
		label: mode === "balance" ? "Saldo pago" : "Resultado pago",
		color: "var(--chart-1)",
	},
	projected: {
		label: mode === "balance" ? "Saldo projetado" : "Resultado previsto",
		color: "var(--muted-foreground)",
	},
})

export const BalanceChart = ({
	date,
	balanceSeries,
	resultSeries,
	openingBalance,
	isLoading = false,
}: BalanceChartProps) => {
	const [mode, setMode] = useState<ChartMode>("balance")
	const showDelayedSkeleton = useDelayedLoading(isLoading)

	const series = mode === "balance" ? balanceSeries : resultSeries
	const chartConfig = useMemo(() => getChartConfig(mode), [mode])
	const isCurrentMonth = date.isSame(dayjs(), "month")
	const todayLabel = isCurrentMonth ? date.date(dayjs().date()).format("DD/MM") : null

	const title = mode === "balance" ? "Saldo em conta" : "Resultado do mês"
	const description =
		mode === "balance"
			? `Saldo inicial de ${formatCurrency(openingBalance)} mais os pagamentos do mês. A linha tracejada considera também os lançamentos em aberto até o fim do mês.`
			: "Soma acumulada de entradas e saídas com vencimento no mês. Pago considera os lançamentos já quitados; previsto inclui todos."

	if (showDelayedSkeleton) {
		return <Skeleton className="h-[368px] w-full" />
	}

	return (
		<Card className="flex-1">
			<CardHeader>
				<CardTitle>{title}</CardTitle>
				<CardAction>
					<ToggleGroup
						type="single"
						variant="outline"
						size="sm"
						value={mode}
						onValueChange={(value) => value && setMode(value as ChartMode)}
						aria-label="Visualização do gráfico"
					>
						<ToggleGroupItem value="balance" className="text-xs px-3">
							Saldo em conta
						</ToggleGroupItem>
						<ToggleGroupItem value="result" className="text-xs px-3">
							Resultado do mês
						</ToggleGroupItem>
					</ToggleGroup>
				</CardAction>
				<CardDescription>
					<span className="capitalize">{date.format("MMMM YYYY")}</span> · {description}
				</CardDescription>
			</CardHeader>
			<CardContent className="px-4 pb-2 sm:px-6">
				{series.length === 0 ? (
					<div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
						Nenhum lançamento neste mês.
					</div>
				) : (
					<ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
						<AreaChart data={series} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
							<CartesianGrid vertical={false} />
							<XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
							<YAxis
								tickLine={false}
								axisLine={false}
								width={88}
								tickFormatter={formatCompactCurrency}
								domain={["auto", "auto"]}
							/>
							<ChartTooltip
								cursor={false}
								content={
									<ChartTooltipContent
										indicator="dashed"
										labelFormatter={(label) => `Dia ${label}`}
									/>
								}
							/>
							<ReferenceLine y={0} stroke="var(--border)" />
							{todayLabel && (
								<ReferenceLine
									x={todayLabel}
									stroke="var(--muted-foreground)"
									strokeDasharray="3 3"
									label={{
										value: "Hoje",
										position: "insideTopRight",
										fontSize: 11,
										fill: "var(--muted-foreground)",
									}}
								/>
							)}
							<Area
								dataKey="projected"
								type="monotone"
								stroke="var(--color-projected)"
								strokeDasharray="6 4"
								strokeWidth={2}
								fill="none"
								dot={false}
							/>
							<Area
								dataKey="realized"
								type="monotone"
								stroke="var(--color-realized)"
								strokeWidth={2}
								fill="var(--color-realized)"
								fillOpacity={0.12}
								dot={false}
							/>
							<ChartLegend content={<ChartLegendContent />} />
						</AreaChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	)
}
