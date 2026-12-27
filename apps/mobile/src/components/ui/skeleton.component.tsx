import { View, type ViewProps } from "react-native"

export interface SkeletonProps extends ViewProps {
	className?: string
}

export const Skeleton = ({ className, ...props }: SkeletonProps) => (
	<View className={["rounded-md bg-muted opacity-75", className].filter(Boolean).join(" ")} {...props} />
)
