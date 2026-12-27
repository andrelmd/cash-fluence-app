import { formatBytes } from "@cash-fluence/core"
import { useCoreServices } from "@cash-fluence/core/react"
import { getVersion } from "@tauri-apps/api/app"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "../../components/ui/button.component"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card.component"
import { Progress } from "../../components/ui/progress.component"
import { Spinner } from "../../components/ui/spinner.component"
import { useUpdater } from "../../contexts/updater.context"

export const AppVersionCard = () => {
	const { logger } = useCoreServices()
	const [currentVersion, setCurrentVersion] = useState<string | null>(null)
	const [versionError, setVersionError] = useState(false)
	const { updateAvailable, checking, downloading, progress, totalSize, updateMetadata, installUpdate, error } =
		useUpdater()

	useEffect(() => {
		let isMounted = true

		getVersion()
			.then((version) => {
				if (isMounted) setCurrentVersion(version)
			})
			.catch((err) => {
				logger.error("Falha ao obter versão do aplicativo:", err)
				if (isMounted) setVersionError(true)
			})

		return () => {
			isMounted = false
		}
	}, [logger])

	const percentage = totalSize > 0 ? (progress / totalSize) * 100 : 0

	const handleInstallUpdate = () => {
		toast.promise(() => installUpdate(), {
			loading: "Instalando...",
			success: "Atualização instalada com sucesso",
			error: "Erro ao instalar atualização",
		})
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Versão do aplicativo</CardTitle>
				<CardDescription>Informações sobre a versão instalada e atualizações disponíveis.</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<div className="flex items-center justify-between gap-4">
					<span className="text-sm text-muted-foreground">Versão atual</span>
					<span className="text-sm font-medium">
						{currentVersion
							? `v${currentVersion}`
							: versionError
								? "Não foi possível obter a versão"
								: "Carregando..."}
					</span>
				</div>

				{updateAvailable ? (
					<div className="flex flex-col gap-3 rounded-lg border p-4">
						<div className="flex flex-wrap items-center justify-between gap-4">
							<div className="flex flex-col gap-1">
								<span className="font-medium">Nova versão disponível</span>
								<span className="text-sm text-muted-foreground">
									{updateMetadata?.version && `v${updateMetadata.version}`}
									{totalSize > 0 && ` - ${formatBytes(totalSize)}`}
								</span>
							</div>
							<Button onClick={handleInstallUpdate} disabled={downloading}>
								Atualizar agora
							</Button>
						</div>
						{downloading && <Progress value={percentage} className="h-2" />}
					</div>
				) : (
					<div className="flex items-center gap-2 text-sm text-muted-foreground">
						{checking ? (
							<>
								<Spinner />
								<span>Verificando atualizações...</span>
							</>
						) : error ? (
							<span>Não foi possível verificar atualizações.</span>
						) : (
							<span>Você está na versão mais recente.</span>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	)
}
