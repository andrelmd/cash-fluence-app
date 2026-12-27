import { useEffect, useState } from "react"

export const useDelayedLoading = (isLoading: boolean, delayMs: number = 300): boolean => {
	const [showSkeleton, setShowSkeleton] = useState(false)

	useEffect(() => {
		if (!isLoading) {
			setShowSkeleton(false)
			return
		}

		const timeout = setTimeout(() => setShowSkeleton(true), delayMs)

		return () => clearTimeout(timeout)
	}, [isLoading, delayMs])

	return showSkeleton
}
