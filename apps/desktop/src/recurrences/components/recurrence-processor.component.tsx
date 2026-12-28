import { RECURRENCE_PROCESSOR_LOCK_KEY } from "@cash-fluence/core"
import { useCoreServices } from "@cash-fluence/core/react"
import { useEffect } from "react"
import { toast } from "sonner"

export const RecurrenceProcessor = () => {
	const { lockService, recurrenceProcessor, logger } = useCoreServices()

	useEffect(() => {
		const processRecurrences = async () => {
			try {
				await recurrenceProcessor.processRecurrences()
			} catch (error) {
				try {
					await lockService.releaseLock(RECURRENCE_PROCESSOR_LOCK_KEY)
				} catch (releaseError) {
					logger.error("Could not release recurrence processing lock", releaseError)
				}
				logger.error("Erro ao processar recorrências", error)
				throw error
			}
		}

		const runRecurrenceProcessing = async () => {
			try {
				const hasLock = await lockService.acquireLock(RECURRENCE_PROCESSOR_LOCK_KEY)

				if (!hasLock) {
					logger.info(
						"Could not acquire lock for recurrence processing. Another instance may be running or already processed today."
					)
					return
				}

				const processingPromise = processRecurrences()

				toast.promise(processingPromise, {
					loading: "Processando recorrências...",
					success: "Recorrências processadas com sucesso!",
					error: "Erro ao processar recorrências",
				})

				await processingPromise.catch(() => undefined)
			} catch (error) {
				logger.error("Could not acquire lock for recurrence processing", error)
			}
		}

		runRecurrenceProcessing()
	}, [lockService, recurrenceProcessor, logger])

	return null
}
