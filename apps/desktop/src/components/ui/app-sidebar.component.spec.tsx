import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { AppPage } from "../layouts/app-layout/constants/app-pages.constants"
import { AppSidebar } from "./app-sidebar.component"
import { SidebarProvider, SidebarTrigger } from "./sidebar.component"

const mocks = vi.hoisted(() => ({ isMobile: false }))

vi.mock("@/hooks/use-mobile.hook", () => ({
	useIsMobile: () => mocks.isMobile,
}))

describe("AppSidebar", () => {
	beforeEach(() => {
		mocks.isMobile = false
		document.cookie = "sidebar_state=; path=/; max-age=0"
	})

	it("renders the Cash Fluence logo and brand name in the header", () => {
		render(
			<SidebarProvider>
				<AppSidebar onSelect={vi.fn()} selectedPage={AppPage.DASHBOARD} />
			</SidebarProvider>
		)

		const logo = screen.getByRole("img", { name: "Cash Fluence" })
		expect(logo).toHaveAttribute("src", "/logo.png")
		expect(screen.getByText("Cash Fluence")).toBeInTheDocument()
	})

	it("keeps the sidebar expanded when selecting a page on desktop", async () => {
		const user = userEvent.setup()
		const onSelect = vi.fn()

		render(
			<SidebarProvider>
				<AppSidebar onSelect={onSelect} selectedPage={AppPage.DASHBOARD} />
			</SidebarProvider>
		)
		await user.click(screen.getByRole("button", { name: "Configurações" }))

		expect(onSelect).toHaveBeenCalledWith(AppPage.SETTINGS)
		expect(document.querySelector('[data-slot="sidebar"]')).toHaveAttribute("data-state", "expanded")
		expect(document.cookie).not.toContain("sidebar_state=false")
	})

	it("closes the mobile sheet when selecting a page on mobile", async () => {
		mocks.isMobile = true
		const user = userEvent.setup()
		const onSelect = vi.fn()

		render(
			<SidebarProvider>
				<SidebarTrigger />
				<AppSidebar onSelect={onSelect} selectedPage={AppPage.DASHBOARD} />
			</SidebarProvider>
		)
		await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
		expect(document.querySelector('[data-mobile="true"]')).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "Configurações" }))

		expect(onSelect).toHaveBeenCalledWith(AppPage.SETTINGS)
		await waitFor(() => expect(document.querySelector('[data-mobile="true"]')).not.toBeInTheDocument())
	})
})
