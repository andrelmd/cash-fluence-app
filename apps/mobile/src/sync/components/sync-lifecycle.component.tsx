import { useSync } from "@cash-fluence/core/react"
import { useEffect } from "react"
import { AppState } from "react-native"

export const SyncLifecycle = () => {
	const { coordinator } = useSync()

	useEffect(() => {
		const subscription = AppState.addEventListener("change", (nextState) => {
			if (nextState === "active") {
				void coordinator.start().catch(() => undefined)
			} else if (nextState === "background") {
				void coordinator.stop().catch(() => undefined)
			}
		})

		return () => {
			subscription.remove()
		}
	}, [coordinator])

	return null
}
