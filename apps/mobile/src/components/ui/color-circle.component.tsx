import { type Color } from "@cash-fluence/core"
import { View, type ViewProps } from "react-native"
import { CATEGORY_COLOR_MAP } from "../../constants/category-colors.constants"

export type ColorCircleSize = "xs" | "sm" | "md" | "lg"

export interface ColorCircleProps extends ViewProps {
	color: Color
	size?: ColorCircleSize
	className?: string
}

const SIZE_CLASSES: Record<ColorCircleSize, string> = {
	xs: "h-3 w-3",
	sm: "h-4 w-4",
	md: "h-6 w-6",
	lg: "h-8 w-8",
}

export const ColorCircle = ({ color, size = "md", className, ...props }: ColorCircleProps) => {
	const colorEntry = CATEGORY_COLOR_MAP[color]

	return (
		<View
			className={["rounded-full", SIZE_CLASSES[size], colorEntry.swatchClass, className]
				.filter(Boolean)
				.join(" ")}
			style={{ backgroundColor: colorEntry.hex }}
			{...props}
		/>
	)
}
