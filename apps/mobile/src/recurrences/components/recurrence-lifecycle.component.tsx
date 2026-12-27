import { RECURRENCE_PROCESSOR_LOCK_KEY } from "@cash-fluence/core"
import { useCoreServices } from "@cash-fluence/core/react"
import { useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useRef } from "react"
import { AppState, type AppStateStatus } from "react-native"

export const RecurrenceLifecycle = () => {
	const { lockService, recurrenceProcessor, logger } = useCoreServices()
	const queryClient = useQueryClient()
	const isProcessingRef = useRef(false)

	const runRecurrenceProcessing = useCallback(async () => {
		if (isProcessingRef.current) return
		isProcessingRef.current = true

		try {
			const hasLock = await lockService.acquireLock(RECURRENCE_PROCESSOR_LOCK_KEY)
			if (!hasLock) {
				logger.info(
					"Could not acquire lock for recurrence processing. Another instance may be running or already processed today."
				)
				return
			}

			try {
				await recurrenceProcessor.processRecurrences()
				await queryClient.invalidateQueries()
			} catch (error) {
				try {
					await lockService.releaseLock(RECURRENCE_PROCESSOR_LOCK_KEY)
				} catch (releaseError) {
					logger.error("Could not release recurrence processing lock", releaseError)
				}
				logger.error("Erro ao processar recorrências", error)
			}
		} catch (error) {
			logger.error("Could not acquire lock for recurrence processing", error)
		} finally {
			isProcessingRef.current = false
		}
	}, [lockService, recurrenceProcessor, logger, queryClient])

	useEffect(() => {
		void runRecurrenceProcessing()

		const subscription = AppState.addEventListener("change", (nextState: AppStateStatus) => {
			if (nextState === "active") {
				void runRecurrenceProcessing()
			}
		})

		return () => {
			subscription.remove()
		}
	}, [runRecurrenceProcessing])

	return null
}
