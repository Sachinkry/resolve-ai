"use client"

import * as React from "react"
import { api } from "@workspace/backend/convex/_generated/api"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { Separator } from "@workspace/ui/components/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { useMutation, useQuery } from "convex/react"
import { captureException } from "@workspace/ui/lib/error-tracking"
import {
  Building2,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react"

import { UserMenu } from "@/modules/auth/ui/components/user-menu"
import {
  AppSidebar,
  type DashboardTab,
} from "@/modules/dashboard/ui/components/app-sidebar"
import { OrganizationsView } from "@/modules/organizations/ui/views/organizations-view"

const TAB_TITLES: Record<DashboardTab, string> = {
  overview: "Overview",
  conversations: "Conversations",
  users: "Team & Users",
  organizations: "Organizations",
  settings: "Settings",
}

/** Main authenticated dashboard view with synced sidebar and tabs. */
export function DashboardView() {
  const currentUser = useQuery(api.auth.getCurrentUser)
  const orgData = useQuery(api.organizations.listMine)
  const users = useQuery(api.users.getMany, currentUser ? {} : "skip")
  const addUser = useMutation(api.users.add)
  const [activeTab, setActiveTab] = React.useState<DashboardTab>("overview")
  const [name, setName] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, setIsPending] = React.useState(false)

  const activeOrg =
    orgData?.organizations.find(
      (org) => org._id === orgData.activeOrganizationId,
    ) ??
    orgData?.organizations[0] ??
    null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    setError(null)
    setIsPending(true)
    try {
      await addUser({ name: trimmed })
      setName("")
    } catch (err) {
      captureException(err, { action: "users:add" })
      setError("Failed to add user. Please try again.")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={currentUser}
      />

      <SidebarInset>
        <header className="border-border flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <h1 className="text-sm font-semibold">{TAB_TITLES[activeTab]}</h1>
          </div>

          <Badge variant="outline">
            {activeOrg ? activeOrg.name : "Personal Workspace"}
          </Badge>
        </header>

        <main className="flex flex-1 flex-col gap-6 p-6">
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as DashboardTab)}
            className="w-full"
          >
            <TabsList>
              <TabsTrigger value="overview">
                <LayoutDashboard />
                Overview
              </TabsTrigger>
              <TabsTrigger value="conversations">
                <MessageSquare />
                Conversations
              </TabsTrigger>
              <TabsTrigger value="users">
                <Users />
                Team &amp; Users
              </TabsTrigger>
              <TabsTrigger value="organizations">
                <Building2 />
                Organizations
              </TabsTrigger>
              <TabsTrigger value="settings">
                <Settings />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardDescription>Account</CardDescription>
                    <CardTitle>{currentUser?.name || "Signed in"}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground text-xs">
                    {currentUser?.email || "Authenticated session"}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardDescription>Saved Users</CardDescription>
                    <CardTitle>{users ? users.length : "—"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab("users")}
                    >
                      Manage users
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardDescription>Support Inbox</CardDescription>
                    <CardTitle>Ready</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab("conversations")}
                    >
                      Open conversations
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="organizations" className="mt-4">
              <OrganizationsView />
            </TabsContent>

            <TabsContent value="conversations" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Conversations</CardTitle>
                  <CardDescription>
                    Customer, AI, and human agent threads will appear here.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  No conversations yet. Connect your widget or seed a thread to
                  get started.
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="mt-4">
              <Card className="max-w-lg">
                <CardHeader>
                  <CardTitle>Team &amp; Users</CardTitle>
                  <CardDescription>
                    Add and inspect users scoped to your authenticated session.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter user name..."
                    />
                    <Button
                      type="submit"
                      disabled={isPending || !name.trim()}
                    >
                      Add User
                    </Button>
                  </form>

                  {error && (
                    <p role="alert" className="text-destructive text-sm">
                      {error}
                    </p>
                  )}

                  <pre className="bg-muted text-muted-foreground overflow-auto rounded-lg p-3 font-mono text-xs">
                    {JSON.stringify(users, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="mt-4">
              <Card className="max-w-lg">
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                  <CardDescription>
                    Manage your current Better Auth session.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  {currentUser && <UserMenu user={currentUser} />}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
