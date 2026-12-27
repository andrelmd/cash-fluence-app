import { useEffect } from "react"
import { toast } from "sonner"
import { lockService } from "../../lock/services/lock-service-impl"
import { Logger } from "../../logger/logger.service"
import { RECURRENCE_PROCESSOR_LOCK_KEY } from "../constants/recurrence.constants"
import { recurrenceProcessor } from "../services/recurrence-processor-service-impl"

export const RecurrenceProcessor = () => {
	useEffect(() => {
		const processRecurrences = async () => {
			try {
				await recurrenceProcessor.processRecurrences()
			} catch (error) {
				try {
					await lockService.releaseLock(RECURRENCE_PROCESSOR_LOCK_KEY)
				} catch (releaseError) {
					Logger.error("Could not release recurrence processing lock", releaseError)
				}
				Logger.error("Erro ao processar recorrências", error)
				throw error
			}
		}

		const runRecurrenceProcessing = async () => {
			try {
				const hasLock = await lockService.acquireLock(RECURRENCE_PROCESSOR_LOCK_KEY)

				if (!hasLock) {
					Logger.info(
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
				Logger.error("Could not acquire lock for recurrence processing", error)
			}
		}

		runRecurrenceProcessing()
	}, [])

	return null
}
