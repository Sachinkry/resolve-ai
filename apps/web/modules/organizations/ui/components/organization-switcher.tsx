"use client"

import * as React from "react"
import { api } from "@workspace/backend/convex/_generated/api"
import type { Id } from "@workspace/backend/convex/_generated/dataModel"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"
import { captureException } from "@workspace/ui/lib/error-tracking"
import { useMutation, useQuery } from "convex/react"
import {
  Building2,
  Check,
  ChevronsUpDown,
  Plus,
  Settings2,
} from "lucide-react"

import { CreateOrganizationDialog } from "@/modules/organizations/ui/components/create-organization-dialog"

/** Clerk-style organization switcher in the sidebar header. */
export function OrganizationSwitcher({
  onManageOrganizations,
}: {
  onManageOrganizations?: () => void
}) {
  const data = useQuery(api.organizations.listMine)
  const setActive = useMutation(api.organizations.setActive)
  const [createOpen, setCreateOpen] = React.useState(false)

  const organizations = data?.organizations ?? []
  const limitReached = organizations.length >= 1
  const activeOrg =
    organizations.find((org) => org._id === data?.activeOrganizationId) ??
    organizations[0] ??
    null

  async function handleSelect(organizationId: Id<"organizations">) {
    try {
      await setActive({ organizationId })
    } catch (err) {
      captureException(err, { action: "organizations:setActive" })
    }
  }

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size="lg"
                  className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
                />
              }
            >
              <div className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
                <Building2 className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {activeOrg ? activeOrg.name : "Personal Workspace"}
                </span>
                <span className="text-muted-foreground truncate text-xs">
                  {activeOrg ? activeOrg.role : "No organization selected"}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </DropdownMenuTrigger>

            <DropdownMenuContent className="min-w-56" side="bottom" align="start">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Organizations</DropdownMenuLabel>
                {organizations.length === 0 ? (
                  <DropdownMenuItem disabled>
                    No organizations yet
                  </DropdownMenuItem>
                ) : (
                  organizations.map((org) => (
                    <DropdownMenuItem
                      key={org._id}
                      onClick={() => handleSelect(org._id)}
                    >
                      <Building2 />
                      <span className="flex-1 truncate">{org.name}</span>
                      {activeOrg?._id === org._id && <Check />}
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => setCreateOpen(true)}>
                <Plus />
                <span className="flex-1">Create organization</span>
                {limitReached && (
                  <span className="text-muted-foreground text-[11px]">
                    1/1
                  </span>
                )}
              </DropdownMenuItem>

              {onManageOrganizations && (
                <DropdownMenuItem onClick={onManageOrganizations}>
                  <Settings2 />
                  <span>Manage organizations</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <CreateOrganizationDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        limitReached={limitReached}
      />
    </>
  )
}
