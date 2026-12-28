import { useQueryClient } from "@tanstack/react-query"
import { createContext, ReactNode, useContext, useEffect, useState } from "react"
import { SyncCoordinator, SyncStatusSnapshot } from "../../sync/services/sync-coordinator.service"

interface SyncContextValue {
	coordinator: SyncCoordinator
	status: SyncStatusSnapshot
}

const SyncContext = createContext<SyncContextValue | null>(null)

export interface SyncProviderProps {
	coordinator: SyncCoordinator
	autoStart?: boolean
	children: ReactNode
}

export function SyncProvider({ coordinator, autoStart = true, children }: SyncProviderProps) {
	const queryClient = useQueryClient()
	const [status, setStatus] = useState<SyncStatusSnapshot>(() => coordinator.getSnapshot())

	useEffect(() => {
		const unsubStatus = coordinator.onStatusChange(setStatus)
		const unsubData = coordinator.onDataChanged(() => {
			void queryClient.invalidateQueries()
		})

		if (autoStart) {
			void coordinator.start().catch(() => undefined)
		}

		return () => {
			unsubStatus()
			unsubData()
		}
	}, [coordinator, queryClient, autoStart])

	return <SyncContext.Provider value={{ coordinator, status }}>{children}</SyncContext.Provider>
}

export function useSync(): SyncContextValue {
	const context = useContext(SyncContext)
	if (!context) {
		throw new Error("useSync must be used within a SyncProvider")
	}
	return context
}

export function useOptionalSync(): SyncContextValue | null {
	return useContext(SyncContext)
}
