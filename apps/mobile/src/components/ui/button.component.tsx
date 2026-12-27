import { type ReactNode } from "react"
import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native"

export type ButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
export type ButtonSize = "default" | "sm" | "lg" | "icon" | "icon-sm"

export interface ButtonProps extends Omit<PressableProps, "children"> {
	variant?: ButtonVariant
	size?: ButtonSize
	loading?: boolean
	className?: string
	textClassName?: string
	children: ReactNode
}

const CONTAINER_VARIANTS: Record<ButtonVariant, string> = {
	default: "bg-primary",
	destructive: "bg-destructive",
	outline: "border border-border bg-background",
	secondary: "bg-secondary",
	ghost: "bg-transparent",
	link: "bg-transparent",
}

const TEXT_VARIANTS: Record<ButtonVariant, string> = {
	default: "text-primary-foreground",
	destructive: "text-white",
	outline: "text-foreground",
	secondary: "text-secondary-foreground",
	ghost: "text-foreground",
	link: "text-primary underline",
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
	default: "h-11 px-4 py-2 rounded-lg",
	sm: "h-9 px-3 py-1.5 rounded-lg",
	lg: "h-12 px-5 py-2.5 rounded-xl",
	icon: "h-10 w-10 rounded-lg",
	"icon-sm": "h-8 w-8 rounded-md",
}

export const Button = ({
	variant = "default",
	size = "default",
	loading = false,
	disabled = false,
	className,
	textClassName,
	children,
	...props
}: ButtonProps) => {
	const isDisabled = disabled || loading
	const isPrimitiveChild = typeof children === "string" || typeof children === "number"

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityState={{ disabled: isDisabled, busy: loading }}
			disabled={isDisabled}
			className={[
				"flex-row items-center justify-center gap-2",
				CONTAINER_VARIANTS[variant],
				SIZE_CLASSES[size],
				isDisabled && "opacity-50",
				className,
			]
				.filter(Boolean)
				.join(" ")}
			{...props}
		>
			{loading ? <ActivityIndicator size="small" /> : null}
			{isPrimitiveChild ? (
				<Text
					className={["text-sm font-medium", TEXT_VARIANTS[variant], textClassName].filter(Boolean).join(" ")}
				>
					{children}
				</Text>
			) : (
				children
			)}
		</Pressable>
	)
}
