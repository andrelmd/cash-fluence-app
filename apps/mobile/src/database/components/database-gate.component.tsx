import { getErrorMessage } from "@cash-fluence/core"
import { useCoreServices } from "@cash-fluence/core/react"
import { ReactNode, useEffect, useState } from "react"
import { ActivityIndicator, Pressable, Text, View } from "react-native"

interface DatabaseGateProps {
	children: ReactNode
}

type DatabaseGateStatus = "loading" | "ready" | "error"

export const DatabaseGate = ({ children }: DatabaseGateProps) => {
	const { databaseService, logger } = useCoreServices()
	const [status, setStatus] = useState<DatabaseGateStatus>("loading")
	const [errorMessage, setErrorMessage] = useState<string | null>(null)
	const [attempt, setAttempt] = useState(0)

	useEffect(() => {
		let isActive = true

		const initialize = async () => {
			try {
				await databaseService.init()
				if (!isActive) return
				setStatus("ready")
			} catch (error) {
				if (!isActive) return
				const message = getErrorMessage(error)
				logger.error("Erro ao inicializar banco de dados", error)
				setErrorMessage(message)
				setStatus("error")
			}
		}

		void initialize()

		return () => {
			isActive = false
		}
	}, [attempt, databaseService, logger])

	const handleRetry = () => {
		setStatus("loading")
		setErrorMessage(null)
		setAttempt((currentAttempt) => currentAttempt + 1)
	}

	if (status === "ready") {
		return <>{children}</>
	}

	if (status === "error") {
		return (
			<View className="flex-1 items-center justify-center gap-4 bg-white px-6">
				<Text className="text-center text-xl font-bold text-slate-900">Banco de dados indisponível</Text>
				{errorMessage ? <Text className="text-center text-sm text-slate-600">{errorMessage}</Text> : null}
				<Pressable
					accessibilityRole="button"
					accessibilityLabel="Tentar novamente"
					onPress={handleRetry}
					className="rounded-lg bg-slate-900 px-5 py-3"
				>
					<Text className="text-sm font-semibold text-white">Tentar novamente</Text>
				</Pressable>
			</View>
		)
	}

	return (
		<View className="flex-1 items-center justify-center gap-3 bg-white px-6">
			<ActivityIndicator size="large" />
			<Text className="text-sm text-slate-600">Carregando banco de dados...</Text>
		</View>
	)
}
