import { AlertTriangleIcon } from "lucide-react"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { DatabaseInfo } from "../interfaces/database-info.interface"

interface DatabaseGateErrorProps {
	databaseInfo: DatabaseInfo | null
	errorMessage: string | null
	onRetry: () => void
	onResetToDefault: () => void
}

export const DatabaseGateError = ({
	databaseInfo,
	errorMessage,
	onRetry,
	onResetToDefault,
}: DatabaseGateErrorProps) => {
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
							<code className="rounded-md bg-muted px-3 py-2 text-sm break-all">{databaseInfo.path}</code>
						</div>
					)}
					{errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
					<div className="flex flex-wrap gap-2">
						<Button onClick={onRetry}>Tentar novamente</Button>
						{databaseInfo?.isCustom && (
							<Button variant="outline" onClick={onResetToDefault}>
								Usar local padrão
							</Button>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
