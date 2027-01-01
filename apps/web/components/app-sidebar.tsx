"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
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
} from "@workspace/ui/components/sidebar"
import {
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquare,
  Settings,
  Sparkles,
  Users,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"

export type DashboardTab = "overview" | "conversations" | "users" | "settings"

const NAV_ITEMS: {
  id: DashboardTab
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "conversations", label: "Conversations", icon: MessageSquare },
  { id: "users", label: "Team & Users", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
]

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "?"
  const parts = source.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export type SidebarUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

/** Authenticated workspace sidebar synced with the main dashboard tabs. */
export function AppSidebar({
  activeTab,
  onTabChange,
  user,
}: {
  activeTab: DashboardTab
  onTabChange: (tab: DashboardTab) => void
  user?: SidebarUser | null
}) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = React.useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.replace("/sign-in")
            router.refresh()
          },
        },
      })
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => onTabChange("overview")}>
              <div className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
                <Sparkles className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Resolve AI</span>
                <span className="text-muted-foreground truncate text-xs">
                  Support Workspace
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      tooltip={item.label}
                      isActive={activeTab === item.id}
                      onClick={() => onTabChange(item.id)}
                    >
                      <Icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2 p-1 group-data-[collapsible=icon]:justify-center">
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name ?? user.email ?? "User avatar"}
              className="size-8 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium">
              {getInitials(user?.name, user?.email)}
            </div>
          )}

          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-medium">
              {user?.name || "Signed in"}
            </p>
            {user?.email && (
              <p className="text-muted-foreground truncate text-xs">
                {user.email}
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            title="Sign out"
            disabled={isSigningOut}
            onClick={handleSignOut}
            className="shrink-0 group-data-[collapsible=icon]:hidden"
          >
            {isSigningOut ? (
              <Loader2 className="animate-spin" />
            ) : (
              <LogOut />
            )}
          </Button>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
