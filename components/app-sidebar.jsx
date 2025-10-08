import * as React from "react"
import { Hash, Plus, Settings2, HelpCircle, Info, LogOut } from "lucide-react"

import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "~/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "~/components/ui/avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "~/components/ui/sidebar"
import UserManagement from "~/components/UserManagement"

/**
 * AppSidebar - Unified sidebar navigation for workspace
 * See ADR-015 for unified sidebar navigation strategy
 * See ADR-001 for Shadcn UI component usage
 * Requirements: REQ-1 AppSidebar Structure
 */
export function AppSidebar({
  channels = [],
  activeChannelId = null,
  onChannelSelect,
  onNewChannel,
  user,
  isOwner = false,
  onLogout,
  workspaceName = "",
  ...props
}) {
  const [settingsOpen, setSettingsOpen] = React.useState(false)

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      {/* Header with workspace name and owner-only Settings button */}
      <SidebarHeader>
        <div className="flex items-center justify-between px-2 py-2">
          <h1 className="text-lg font-semibold truncate">{workspaceName || "Workspace"}</h1>
          {isOwner && (
            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <Settings2 className="h-4 w-4" />
                  <span className="sr-only">Settings</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <UserManagement />
              </DialogContent>
            </Dialog>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Channels Group */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between">
            <span>Channels</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={onNewChannel}
              className="h-5 w-5 ml-auto hover:bg-sidebar-accent"
            >
              <Plus className="h-4 w-4" />
              <span className="sr-only">New Channel</span>
            </Button>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {channels.map((channel) => (
                <SidebarMenuItem key={channel.id}>
                  <SidebarMenuButton
                    isActive={channel.id === activeChannelId}
                    onClick={() => onChannelSelect(channel.id)}
                    tooltip={channel.slug}
                  >
                    <Hash className="h-4 w-4" />
                    <span>{channel.slug}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Documents Group - Placeholder */}
        <SidebarGroup>
          <SidebarGroupLabel>Documents</SidebarGroupLabel>
          <SidebarGroupContent>
            <p className="text-sm text-muted-foreground px-2 py-1">Coming soon</p>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* AI Agents Group - Placeholder */}
        <SidebarGroup>
          <SidebarGroupLabel>AI Agents</SidebarGroupLabel>
          <SidebarGroupContent>
            <p className="text-sm text-muted-foreground px-2 py-1">Coming soon</p>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with user dropdown menu */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="w-full">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback>
                      {user?.email?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate">{user?.email || "User"}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem
                  onClick={() => window.open('https://github.com/supabase-community/supabase-slack-clone', '_blank')}
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>Help</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open('https://github.com/supabase-community/supabase-slack-clone#readme', '_blank')}
                >
                  <Info className="h-4 w-4" />
                  <span>About</span>
                </DropdownMenuItem>
                {isOwner && (
                  <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
                    <DialogTrigger asChild>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Settings2 className="h-4 w-4" />
                        <span>Settings</span>
                      </DropdownMenuItem>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <UserManagement />
                    </DialogContent>
                  </Dialog>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout}>
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
