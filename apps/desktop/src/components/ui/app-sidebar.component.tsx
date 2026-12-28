import { AppPage, appPages } from "../layouts/app-layout/constants/app-pages.constants"
import { UpdateNotification } from "../update-notification.component"
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "./sidebar.component"

interface AppSidebarProps {
	onSelect: (page: AppPage) => void
	selectedPage: AppPage
}

export const AppSidebar = ({ onSelect, selectedPage }: AppSidebarProps) => {
	const { isMobile, setOpenMobile } = useSidebar()

	const handleOnClick = (page: AppPage) => {
		if (isMobile) setOpenMobile(false)
		onSelect(page)
	}

	return (
		<Sidebar variant="sidebar">
			<SidebarHeader className="px-3 py-3">
				<div className="flex items-center gap-2.5">
					<img src="/logo.png" alt="Cash Fluence" className="size-7 shrink-0 rounded-md" />
					<span className="text-sm font-semibold tracking-tight text-sidebar-foreground">Cash Fluence</span>
				</div>
			</SidebarHeader>
			<SidebarContent className="flex flex-1 justify-between">
				<SidebarGroup>
					<SidebarGroupLabel>Páginas</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{appPages.map((item) => (
								<SidebarMenuItem key={item.value}>
									<SidebarMenuButton
										onClick={() => handleOnClick(item.value)}
										isActive={selectedPage === item.value}
									>
										{item.icon}
										{item.label}
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
				<UpdateNotification />
			</SidebarContent>
		</Sidebar>
	)
}
