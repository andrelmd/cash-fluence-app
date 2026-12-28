import { Text, View, type TextProps, type ViewProps } from "react-native"

const mergeClasses = (...classes: (string | undefined | false | null)[]): string => classes.filter(Boolean).join(" ")

export interface CardProps extends ViewProps {
	className?: string
}

export const Card = ({ className, ...props }: CardProps) => (
	<View className={mergeClasses("rounded-xl border border-border bg-card p-4 shadow-sm", className)} {...props} />
)

export const CardHeader = ({ className, ...props }: CardProps) => (
	<View className={mergeClasses("mb-3 gap-1", className)} {...props} />
)

export interface CardTextProps extends TextProps {
	className?: string
}

export const CardTitle = ({ className, ...props }: CardTextProps) => (
	<Text className={mergeClasses("text-base font-semibold text-card-foreground", className)} {...props} />
)

export const CardDescription = ({ className, ...props }: CardTextProps) => (
	<Text className={mergeClasses("text-xs text-muted-foreground", className)} {...props} />
)

export const CardContent = ({ className, ...props }: CardProps) => (
	<View className={mergeClasses("gap-2", className)} {...props} />
)

export const CardFooter = ({ className, ...props }: CardProps) => (
	<View className={mergeClasses("mt-3 flex-row items-center justify-end gap-2", className)} {...props} />
)
