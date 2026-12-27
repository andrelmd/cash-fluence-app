import React, { ReactNode, createContext, useContext } from "react"
import { CoreServices } from "../../services/core-services.interface"

export interface CoreServicesProviderProps {
	services: CoreServices
	children: ReactNode
}

const CoreServicesContext = createContext<CoreServices | undefined>(undefined)

export const CoreServicesProvider: React.FC<CoreServicesProviderProps> = ({ services, children }) => {
	return <CoreServicesContext.Provider value={services}>{children}</CoreServicesContext.Provider>
}

export function useCoreServices(): CoreServices {
	const context = useContext(CoreServicesContext)
	if (context === undefined) {
		throw new Error("useCoreServices must be used within a CoreServicesProvider")
	}
	return context
}
