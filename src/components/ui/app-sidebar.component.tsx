import { AppPage, appPages } from "../layouts/app-layout/constants/app-pages.constants"
import { UpdateNotification } from "../update-notification.component"
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "./sidebar.component"

interface IAppSidebarProps {
	onSelect: (page: AppPage) => void
	selectedPage: AppPage
}

export const AppSidebar = ({ onSelect, selectedPage }: IAppSidebarProps) => {
	const { setOpen, setOpenMobile } = useSidebar()

	const handleOnClick = (page: AppPage) => {
		setOpen(false)
		setOpenMobile(false)
		onSelect(page)
	}

	return (
		<Sidebar variant="sidebar">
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
