import { AlertTriangleIcon } from "lucide-react"
import { ReactNode, useEffect, useState } from "react"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Spinner } from "../../components/ui/spinner.component"
import { databaseSettingsService } from "../../settings/services/database-settings-service-impl"
import { DatabaseInfo } from "../interfaces/database-info.interface"
import { databaseService } from "../services/database-service-impl"

interface DatabaseGateProps {
	children: ReactNode
}

type DatabaseGateStatus = "loading" | "ready" | "error"

const getErrorMessage = (error: unknown): string => {
	if (typeof error === "string") return error
	if (error instanceof Error) return error.message
	return String(error)
}

export const DatabaseGate = ({ children }: DatabaseGateProps) => {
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
	}, [attempt])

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
			<div className="flex min-h-dvh w-full items-center justify-center bg-background p-6">
				<Card className="w-full max-w-lg">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<AlertTriangleIcon className="size-5 text-destructive" />
							Banco de dados indisponível
						</CardTitle>
						<CardDescription>
							Não foi possível abrir o banco de dados. Verifique se o local abaixo está disponível e tente
							novamente.
						</CardDescription>
					</CardHeader>
					<CardContent className="flex flex-col gap-4">
						{databaseInfo && (
							<div className="flex flex-col gap-1">
								<span className="text-sm font-medium">Local configurado</span>
								<code className="rounded-md bg-muted px-3 py-2 text-sm break-all">
									{databaseInfo.path}
								</code>
							</div>
						)}
						{errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
						<div className="flex flex-wrap gap-2">
							<Button onClick={handleRetry}>Tentar novamente</Button>
							{databaseInfo?.isCustom && (
								<Button variant="outline" onClick={handleResetToDefault}>
									Usar local padrão
								</Button>
							)}
						</div>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className="flex min-h-dvh w-full flex-col items-center justify-center gap-3 bg-background p-6">
			<Spinner className="size-6" />
			<span className="text-sm text-muted-foreground">Carregando banco de dados...</span>
		</div>
	)
}
