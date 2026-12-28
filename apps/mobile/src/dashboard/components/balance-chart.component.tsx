import { formatCurrency, type DailyBalancePoint } from "@cash-fluence/core"
import { useDelayedLoading } from "@cash-fluence/core/react"
import dayjs, { type Dayjs } from "dayjs"
import { useMemo, useState } from "react"
import { Pressable, Text, View, type LayoutChangeEvent } from "react-native"
import { LineChart } from "react-native-gifted-charts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Skeleton } from "../../components/ui/skeleton.component"
import { useTheme } from "../../contexts/theme.context"
import {
	computeYAxisBounds,
	formatChartYLabel,
	mapDailySeriesToChartData,
	type BalanceChartDataPoint,
	type ChartSeriesMode,
} from "../helpers/balance-chart.helper"

export interface BalanceChartProps {
	date: Dayjs
	balanceSeries: DailyBalancePoint[]
	resultSeries: DailyBalancePoint[]
	openingBalance: number
	isLoading?: boolean
}

const CHART_HEIGHT = 200
const DEFAULT_CONTAINER_WIDTH = 300
const Y_AXIS_LABEL_WIDTH = 72
const NO_OF_SECTIONS = 4

export const BalanceChart = ({
	date,
	balanceSeries,
	resultSeries,
	openingBalance,
	isLoading = false,
}: BalanceChartProps) => {
	const [mode, setMode] = useState<ChartSeriesMode>("balance")
	const [chartContainerWidth, setChartContainerWidth] = useState(DEFAULT_CONTAINER_WIDTH)
	const showDelayedSkeleton = useDelayedLoading(isLoading)
	const { resolvedTheme } = useTheme()
	const isDark = resolvedTheme === "dark"

	const series = mode === "balance" ? balanceSeries : resultSeries
	const isCurrentMonth = date.isSame(dayjs(), "month")
	const todayDay = isCurrentMonth ? dayjs().date() : null

	const { realizedData, projectedData } = useMemo(
		() => mapDailySeriesToChartData(series, todayDay),
		[series, todayDay]
	)
	const yAxisBounds = useMemo(() => computeYAxisBounds(series, NO_OF_SECTIONS), [series])

	const realizedColor = isDark ? "#3b82f6" : "#e17100"
	const projectedColor = isDark ? "#a1a1a1" : "#737373"
	const rulesColor = isDark ? "#262626" : "#e5e5e5"
	const axisTextColor = isDark ? "#a1a1a1" : "#737373"

	const title = mode === "balance" ? "Saldo em conta" : "Resultado do mês"
	const description =
		mode === "balance"
			? `Saldo inicial de ${formatCurrency(openingBalance)} mais os pagamentos do mês. A linha tracejada considera também os lançamentos em aberto até o fim do mês.`
			: "Soma acumulada de entradas e saídas com vencimento no mês. Pago considera os lançamentos já quitados; previsto inclui todos."

	const realizedLabel = mode === "balance" ? "Saldo pago" : "Resultado pago"
	const projectedLabel = mode === "balance" ? "Saldo projetado" : "Resultado previsto"

	const handleLayout = (event: LayoutChangeEvent) => {
		const nextWidth = Math.floor(event.nativeEvent.layout.width)
		if (nextWidth > 0) {
			setChartContainerWidth(nextWidth)
		}
	}

	if (showDelayedSkeleton) {
		return <Skeleton testID="balance-chart-skeleton" className="h-[340px] w-full rounded-xl" />
	}

	const plotWidth = Math.max(160, chartContainerWidth - Y_AXIS_LABEL_WIDTH - 16)
	const pointSpacing = realizedData.length > 1 ? Math.max(6, plotWidth / (realizedData.length - 1)) : 24

	return (
		<Card>
			<CardHeader className="gap-3">
				<View className="gap-1">
					<CardTitle>{title}</CardTitle>
					<CardDescription>
						<Text className="capitalize">{date.format("MMMM YYYY")}</Text> · {description}
					</CardDescription>
				</View>

				<View className="flex-row self-start rounded-lg border border-border bg-secondary p-1">
					<Pressable
						accessibilityRole="radio"
						accessibilityState={{ selected: mode === "balance", checked: mode === "balance" }}
						onPress={() => setMode("balance")}
						className={`rounded-md px-3 py-1.5 ${mode === "balance" ? "bg-card shadow-sm" : ""}`}
					>
						<Text
							className={`text-xs font-medium ${
								mode === "balance" ? "text-foreground" : "text-muted-foreground"
							}`}
						>
							Saldo em conta
						</Text>
					</Pressable>
					<Pressable
						accessibilityRole="radio"
						accessibilityState={{ selected: mode === "result", checked: mode === "result" }}
						onPress={() => setMode("result")}
						className={`rounded-md px-3 py-1.5 ${mode === "result" ? "bg-card shadow-sm" : ""}`}
					>
						<Text
							className={`text-xs font-medium ${
								mode === "result" ? "text-foreground" : "text-muted-foreground"
							}`}
						>
							Resultado do mês
						</Text>
					</Pressable>
				</View>
			</CardHeader>

			<CardContent onLayout={handleLayout}>
				{series.length === 0 ? (
					<View className="h-[220px] items-center justify-center">
						<Text className="text-sm text-muted-foreground">Nenhum lançamento neste mês.</Text>
					</View>
				) : (
					<View className="gap-3">
						<LineChart
							height={CHART_HEIGHT}
							width={plotWidth}
							initialSpacing={8}
							endSpacing={8}
							spacing={pointSpacing}
							noOfSections={NO_OF_SECTIONS}
							data={realizedData}
							data2={projectedData}
							areaChart1
							color1={realizedColor}
							thickness1={2}
							startFillColor1={realizedColor}
							endFillColor1={realizedColor}
							startOpacity1={0.2}
							endOpacity1={0.02}
							hideDataPoints1
							color2={projectedColor}
							thickness2={2}
							strokeDashArray2={[6, 4]}
							startOpacity2={0}
							endOpacity2={0}
							hideDataPoints2
							yAxisLabelWidth={Y_AXIS_LABEL_WIDTH}
							yAxisThickness={0}
							xAxisThickness={1}
							xAxisColor={rulesColor}
							rulesColor={rulesColor}
							rulesType="solid"
							yAxisTextStyle={{ color: axisTextColor, fontSize: 10 }}
							xAxisLabelTextStyle={{ color: axisTextColor, fontSize: 10 }}
							formatYLabel={formatChartYLabel}
							mostNegativeValue={yAxisBounds.hasNegative ? yAxisBounds.mostNegativeValue : undefined}
							noOfSectionsBelowXAxis={
								yAxisBounds.hasNegative ? yAxisBounds.noOfSectionsBelowXAxis : undefined
							}
							negativeStepValue={yAxisBounds.hasNegative ? yAxisBounds.negativeStepValue : undefined}
							xAxisLabelsAtBottom={yAxisBounds.hasNegative}
							pointerConfig={{
								pointerStripColor: axisTextColor,
								pointerStripWidth: 1,
								pointerColor: realizedColor,
								radius: 4,
								activatePointersOnLongPress: false,
								autoAdjustPointerLabelPosition: true,
								pointerLabelWidth: 190,
								pointerLabelHeight: 84,
								pointerLabelComponent: (items: BalanceChartDataPoint[]) => {
									const point = items[0]
									if (!point) return null

									return (
										<View className="rounded-lg border border-border bg-card p-2.5 shadow-md">
											<Text className="mb-1 text-xs font-semibold text-card-foreground">
												Dia {point.date}
											</Text>
											<View className="flex-row items-center gap-1.5">
												<View
													className="h-2 w-2 rounded-full"
													style={{ backgroundColor: realizedColor }}
												/>
												<Text className="text-xs text-muted-foreground">
													{realizedLabel}:{" "}
													<Text className="font-semibold text-card-foreground">
														{formatCurrency(point.realized)}
													</Text>
												</Text>
											</View>
											<View className="mt-0.5 flex-row items-center gap-1.5">
												<View
													className="h-2 w-2 rounded-full"
													style={{ backgroundColor: projectedColor }}
												/>
												<Text className="text-xs text-muted-foreground">
													{projectedLabel}:{" "}
													<Text className="font-semibold text-card-foreground">
														{formatCurrency(point.projected)}
													</Text>
												</Text>
											</View>
										</View>
									)
								},
							}}
						/>

						<View className="flex-row flex-wrap items-center justify-center gap-4 pt-1">
							<View className="flex-row items-center gap-1.5">
								<View className="h-0.5 w-4 rounded-full" style={{ backgroundColor: realizedColor }} />
								<Text className="text-xs text-muted-foreground">{realizedLabel}</Text>
							</View>
							<View className="flex-row items-center gap-1.5">
								<View className="flex-row items-center gap-0.5">
									<View className="h-0.5 w-1.5" style={{ backgroundColor: projectedColor }} />
									<View className="h-0.5 w-1.5" style={{ backgroundColor: projectedColor }} />
								</View>
								<Text className="text-xs text-muted-foreground">{projectedLabel}</Text>
							</View>
						</View>
					</View>
				)}
			</CardContent>
		</Card>
	)
}
