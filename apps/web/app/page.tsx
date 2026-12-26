"use client"

import * as React from "react"
import Link from "next/link"
import { api } from "@workspace/backend/convex/_generated/api"
import { Badge } from "@workspace/ui/components/badge"
import { Button, buttonVariants } from "@workspace/ui/components/button"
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
import { ConvexError } from "convex/values"
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react"

import { AppSidebar, type DashboardTab } from "@/components/app-sidebar"
import { AuthGuard } from "@/components/auth-guard"
import { UserMenu } from "@/components/user-menu"

const TAB_TITLES: Record<DashboardTab, string> = {
  overview: "Overview",
  conversations: "Conversations",
  users: "Team & Users",
  settings: "Settings",
}

function DashboardContent() {
  const currentUser = useQuery(api.auth.getCurrentUser)
  const demoQuota = useQuery(api.demo.getQuota)
  const users = useQuery(api.users.getMany)
  const addUser = useMutation(api.users.add)
  const [activeTab, setActiveTab] = React.useState<DashboardTab>("overview")
  const [name, setName] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, setIsPending] = React.useState(false)

  const isQuotaExhausted = Boolean(
    demoQuota?.isDemo && demoQuota.remaining === 0,
  )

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
      if (err instanceof ConvexError) {
        setError(
          typeof err.data === "string" ? err.data : "Action limit reached.",
        )
      } else {
        setError("Failed to add user. Please try again.")
      }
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
        demoQuota={demoQuota}
      />

      <SidebarInset>
        <header className="border-border flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <h1 className="text-sm font-semibold">{TAB_TITLES[activeTab]}</h1>
          </div>

          <div className="flex items-center gap-2">
            {demoQuota?.isDemo ? (
              <Badge variant="secondary">
                Demo · {demoQuota.remaining}/{demoQuota.limit} actions left
              </Badge>
            ) : (
              <Badge variant="outline">Authenticated</Badge>
            )}
          </div>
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
              <TabsTrigger value="settings">
                <Settings />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardDescription>Account Mode</CardDescription>
                    <CardTitle>
                      {demoQuota?.isDemo ? "Demo Guest" : "Standard"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground text-xs">
                    {demoQuota?.isDemo
                      ? `${demoQuota.remaining} of ${demoQuota.limit} demo actions remaining.`
                      : "Full access with persistent data."}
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
                      disabled={isQuotaExhausted}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={
                        isQuotaExhausted
                          ? "Demo limit reached"
                          : "Enter user name..."
                      }
                    />
                    <Button
                      type="submit"
                      disabled={isPending || !name.trim() || isQuotaExhausted}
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
                  {currentUser && (
                    <UserMenu user={currentUser} demoQuota={demoQuota} />
                  )}
                  {demoQuota?.isDemo && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                      <span className="text-muted-foreground">
                        Upgrade from Demo Guest to keep unlimited access.
                      </span>
                      <Link
                        href="/sign-up"
                        className={buttonVariants({ size: "sm" })}
                      >
                        Sign up
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function Page() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  )
}
