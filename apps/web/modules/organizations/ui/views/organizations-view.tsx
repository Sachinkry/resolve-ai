"use client"

import * as React from "react"
import { api } from "@workspace/backend/convex/_generated/api"
import type { Id } from "@workspace/backend/convex/_generated/dataModel"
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
import { captureException } from "@workspace/ui/lib/error-tracking"
import { useMutation, useQuery } from "convex/react"
import { ConvexError } from "convex/values"
import { Building2, Loader2, Plus, Trash2, UserPlus } from "lucide-react"

import { CreateOrganizationDialog } from "@/modules/organizations/ui/components/create-organization-dialog"

/** Full organization workspace & member management view. */
export function OrganizationsView() {
  const data = useQuery(api.organizations.listMine)
  const organizations = data?.organizations ?? []
  const limitReached = organizations.length >= 1
  const activeOrg =
    organizations.find((org) => org._id === data?.activeOrganizationId) ??
    organizations[0] ??
    null

  const members = useQuery(
    api.organizations.listMembers,
    activeOrg ? { organizationId: activeOrg._id } : "skip",
  )

  const setActive = useMutation(api.organizations.setActive)
  const renameOrg = useMutation(api.organizations.rename)
  const addMember = useMutation(api.organizations.addMemberByEmail)
  const removeMember = useMutation(api.organizations.removeMember)

  const [createOpen, setCreateOpen] = React.useState(false)
  const [orgName, setOrgName] = React.useState("")
  const [memberEmail, setMemberEmail] = React.useState("")
  const [memberRole, setMemberRole] = React.useState<"member" | "admin">(
    "member",
  )
  const [renameError, setRenameError] = React.useState<string | null>(null)
  const [memberError, setMemberError] = React.useState<string | null>(null)
  const [isRenaming, setIsRenaming] = React.useState(false)
  const [isAddingMember, setIsAddingMember] = React.useState(false)

  React.useEffect(() => {
    setOrgName(activeOrg?.name ?? "")
    setRenameError(null)
    setMemberError(null)
  }, [activeOrg?._id, activeOrg?.name])

  const canManage =
    activeOrg?.role === "owner" || activeOrg?.role === "admin"

  async function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeOrg) return

    setRenameError(null)
    setIsRenaming(true)
    try {
      await renameOrg({ organizationId: activeOrg._id, name: orgName.trim() })
    } catch (err) {
      if (err instanceof ConvexError) {
        setRenameError(
          typeof err.data === "string"
            ? err.data
            : "Failed to rename organization.",
        )
      } else {
        captureException(err, { action: "organizations:rename" })
        setRenameError("Unable to rename organization.")
      }
    } finally {
      setIsRenaming(false)
    }
  }

  async function handleAddMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeOrg) return

    setMemberError(null)
    setIsAddingMember(true)
    try {
      await addMember({
        organizationId: activeOrg._id,
        email: memberEmail.trim(),
        role: memberRole,
      })
      setMemberEmail("")
    } catch (err) {
      if (err instanceof ConvexError) {
        setMemberError(
          typeof err.data === "string" ? err.data : "Failed to add member.",
        )
      } else {
        captureException(err, { action: "organizations:addMemberByEmail" })
        setMemberError("Unable to add member.")
      }
    } finally {
      setIsAddingMember(false)
    }
  }

  async function handleRemoveMember(memberId: Id<"organizationMembers">) {
    if (!activeOrg) return
    setMemberError(null)
    try {
      await removeMember({ organizationId: activeOrg._id, memberId })
    } catch (err) {
      if (err instanceof ConvexError) {
        setMemberError(
          typeof err.data === "string" ? err.data : "Failed to remove member.",
        )
      } else {
        captureException(err, { action: "organizations:removeMember" })
        setMemberError("Unable to remove member.")
      }
    }
  }

  if (data === undefined) {
    return (
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <Loader2 className="size-4 animate-spin" />
        Loading organizations...
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {!activeOrg ? (
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Create your first organization</CardTitle>
            <CardDescription>
              Organizations let you group team members and isolate workspace
              data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus />
              Create organization
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Active Organization</CardTitle>
                <Badge variant="secondary">{activeOrg.role}</Badge>
              </div>
              <CardDescription>
                Slug: <code className="font-mono">{activeOrg.slug}</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <form onSubmit={handleRename} className="flex gap-2">
                <Input
                  value={orgName}
                  disabled={!canManage || isRenaming}
                  onChange={(event) => setOrgName(event.target.value)}
                  placeholder="Organization name"
                />
                <Button
                  type="submit"
                  disabled={
                    !canManage ||
                    isRenaming ||
                    orgName.trim().length < 2 ||
                    orgName.trim() === activeOrg.name
                  }
                >
                  Save
                </Button>
              </form>
              {renameError && (
                <p role="alert" className="text-destructive text-sm">
                  {renameError}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Your Organizations</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {organizations.length}/1 used
                  </Badge>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setCreateOpen(true)}
                  >
                    <Plus />
                    New
                  </Button>
                </div>
              </div>
              <CardDescription>
                Switch which workspace is currently active.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {organizations.map((org) => {
                const isCurrent = org._id === activeOrg._id
                return (
                  <div
                    key={org._id}
                    className="border-border flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Building2 className="text-muted-foreground size-4 shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {org.name}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {org.slug} · {org.role}
                        </p>
                      </div>
                    </div>
                    {isCurrent ? (
                      <Badge variant="outline">Active</Badge>
                    ) : (
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => setActive({ organizationId: org._id })}
                      >
                        Switch
                      </Button>
                    )}
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Members</CardTitle>
              <CardDescription>
                Add existing Resolve AI users to {activeOrg.name} by email.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {canManage && (
                <form
                  onSubmit={handleAddMember}
                  className="flex flex-wrap gap-2"
                >
                  <Input
                    type="email"
                    required
                    value={memberEmail}
                    onChange={(event) => setMemberEmail(event.target.value)}
                    placeholder="teammate@example.com"
                    className="max-w-xs"
                  />
                  <select
                    aria-label="Member role"
                    value={memberRole}
                    onChange={(event) =>
                      setMemberRole(event.target.value as "member" | "admin")
                    }
                    className="border-input bg-background h-8 rounded-lg border px-2.5 text-sm"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <Button
                    type="submit"
                    disabled={isAddingMember || !memberEmail.trim()}
                  >
                    {isAddingMember ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <UserPlus />
                    )}
                    Add member
                  </Button>
                </form>
              )}

              {memberError && (
                <p role="alert" className="text-destructive text-sm">
                  {memberError}
                </p>
              )}

              <div className="flex flex-col gap-2">
                {members?.map((member) => (
                  <div
                    key={member._id}
                    className="border-border flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {member.name || member.email || member.userId}
                      </p>
                      {member.email && (
                        <p className="text-muted-foreground truncate text-xs">
                          {member.email}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{member.role}</Badge>
                      {canManage && member.role !== "owner" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          title="Remove member"
                          onClick={() => handleRemoveMember(member._id)}
                        >
                          <Trash2 className="text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <CreateOrganizationDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        limitReached={limitReached}
      />
    </div>
  )
}
