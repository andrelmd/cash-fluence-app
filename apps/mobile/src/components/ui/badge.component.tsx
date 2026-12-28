import { type ReactNode } from "react"
import { Text, View, type ViewProps } from "react-native"

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "income" | "expense"

export interface BadgeProps extends ViewProps {
	variant?: BadgeVariant
	className?: string
	textClassName?: string
	children: ReactNode
}

const CONTAINER_VARIANTS: Record<BadgeVariant, string> = {
	default: "border-transparent bg-primary",
	secondary: "border-transparent bg-secondary",
	destructive: "border-transparent bg-destructive",
	outline: "border-border bg-transparent",
	income: "border-emerald-500/30 bg-emerald-500/15",
	expense: "border-red-500/30 bg-red-500/15",
}

const TEXT_VARIANTS: Record<BadgeVariant, string> = {
	default: "text-primary-foreground",
	secondary: "text-secondary-foreground",
	destructive: "text-white",
	outline: "text-foreground",
	income: "text-emerald-700 dark:text-emerald-400",
	expense: "text-red-700 dark:text-red-400",
}

export const Badge = ({ variant = "default", className, textClassName, children, ...props }: BadgeProps) => {
	const isPrimitiveChild = typeof children === "string" || typeof children === "number"

	return (
		<View
			className={[
				"flex-row items-center self-start rounded-full border px-2.5 py-0.5",
				CONTAINER_VARIANTS[variant],
				className,
			]
				.filter(Boolean)
				.join(" ")}
			{...props}
		>
			{isPrimitiveChild ? (
				<Text
					className={["text-xs font-medium", TEXT_VARIANTS[variant], textClassName].filter(Boolean).join(" ")}
				>
					{children}
				</Text>
			) : (
				children
			)}
		</View>
	)
}
