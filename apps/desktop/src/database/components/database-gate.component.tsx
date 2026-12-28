import { getErrorMessage } from "@cash-fluence/core"
import { useCoreServices } from "@cash-fluence/core/react"
import { ReactNode, useEffect, useState } from "react"
import { Spinner } from "../../components/ui/spinner.component"
import { databaseSettingsService } from "../../settings/services/database-settings-service-impl"
import { DatabaseInfo } from "../interfaces/database-info.interface"
import { DatabaseGateError } from "./database-gate-error.component"

interface DatabaseGateProps {
	children: ReactNode
}

type DatabaseGateStatus = "loading" | "ready" | "error"

export const DatabaseGate = ({ children }: DatabaseGateProps) => {
	const { databaseService } = useCoreServices()
	const [status, setStatus] = useState<DatabaseGateStatus>("loading")
	const [databaseInfo, setDatabaseInfo] = useState<DatabaseInfo | null>(null)
	const [errorMessage, setErrorMessage] = useState<string | null>(null)
	const [attempt, setAttempt] = useState(0)

	useEffect(() => {
		let isActive = true

		const initialize = async () => {
			setStatus("loading")
			setErrorMessage(null)

			try {
				const info = await databaseSettingsService.getInfo()
				if (!isActive) return
				setDatabaseInfo(info)

				await databaseService.init()
				if (!isActive) return
				setStatus("ready")
			} catch (error) {
				if (!isActive) return
				setErrorMessage(getErrorMessage(error))

				try {
					const info = await databaseSettingsService.getInfo()
					if (isActive) setDatabaseInfo(info)
				} catch {
					// Keeps the previously loaded path when info cannot be read.
				}

				if (isActive) setStatus("error")
			}
		}

		initialize()

		return () => {
			isActive = false
		}
	}, [attempt, databaseService])

	const handleRetry = () => {
		setStatus("loading")
		setAttempt((currentAttempt) => currentAttempt + 1)
	}

	const handleResetToDefault = async () => {
		setStatus("loading")
		setErrorMessage(null)

		try {
			await databaseSettingsService.resetDatabaseLocation()
		} catch (error) {
			setErrorMessage(getErrorMessage(error))
			setStatus("error")
		}
	}

	if (status === "ready") {
		return <>{children}</>
	}

	if (status === "error") {
		return (
			<DatabaseGateError
				databaseInfo={databaseInfo}
				errorMessage={errorMessage}
				onRetry={handleRetry}
				onResetToDefault={handleResetToDefault}
			/>
		)
	}

	return (
		<div className="flex min-h-dvh w-full flex-col items-center justify-center gap-3 bg-background p-6">
			<Spinner className="size-6" />
			<span className="text-sm text-muted-foreground">Carregando banco de dados...</span>
		</div>
	)
}
