import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CoreServices } from "../../services/core-services.interface"
import { CoreServicesProvider, useCoreServices } from "./core-services.context"

const ProbeComponent = () => {
	const services = useCoreServices()
	return <div data-testid="probe">{services.logger ? "has-logger" : "no-logger"}</div>
}

describe("CoreServicesContext", () => {
	it("provides core services to descendants via useCoreServices", () => {
		const mockServices = {
			logger: { info: vi.fn(), error: vi.fn() },
		} as unknown as CoreServices

		render(
			<CoreServicesProvider services={mockServices}>
				<ProbeComponent />
			</CoreServicesProvider>
		)

		expect(screen.getByTestId("probe").textContent).toBe("has-logger")
	})

	it("throws when useCoreServices is called outside CoreServicesProvider", () => {
		const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined)

		expect(() => render(<ProbeComponent />)).toThrow("useCoreServices must be used within a CoreServicesProvider")

		consoleErrorSpy.mockRestore()
	})
})
