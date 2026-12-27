import { View, type ViewProps } from "react-native"

export type ProgressBarTone = "default" | "warning" | "destructive"

export interface ProgressBarProps extends ViewProps {
	value: number
	max?: number
	tone?: ProgressBarTone
	className?: string
	indicatorClassName?: string
}

const TONE_CLASSES: Record<ProgressBarTone, string> = {
	default: "bg-primary",
	warning: "bg-amber-500",
	destructive: "bg-destructive",
}

export const ProgressBar = ({
	value,
	max = 100,
	tone = "default",
	className,
	indicatorClassName,
	...props
}: ProgressBarProps) => {
	const safeMax = max > 0 ? max : 100
	const clampedPercent = Math.max(0, Math.min(100, (value / safeMax) * 100))

	return (
		<View
			accessibilityRole="progressbar"
			accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedPercent) }}
			className={["h-2 w-full overflow-hidden rounded-full bg-secondary", className].filter(Boolean).join(" ")}
			{...props}
		>
			<View
				className={["h-full rounded-full", TONE_CLASSES[tone], indicatorClassName].filter(Boolean).join(" ")}
				style={{ width: `${clampedPercent}%` }}
			/>
		</View>
	)
}
