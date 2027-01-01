"use client"

import * as React from "react"
import { api } from "@workspace/backend/convex/_generated/api"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { captureException } from "@workspace/ui/lib/error-tracking"
import { useMutation } from "convex/react"
import { ConvexError } from "convex/values"
import { Loader2 } from "lucide-react"

/** Modal dialog for creating a new organization workspace. */
export function CreateOrganizationDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createOrg = useMutation(api.organizations.create)
  const [name, setName] = React.useState("")
  const [slug, setSlug] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, setIsPending] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return

    setError(null)
    setIsPending(true)
    try {
      await createOrg({
        name: trimmedName,
        ...(slug.trim() ? { slug: slug.trim() } : {}),
      })
      setName("")
      setSlug("")
      onOpenChange(false)
    } catch (err) {
      if (err instanceof ConvexError) {
        setError(
          typeof err.data === "string"
            ? err.data
            : "Could not create organization.",
        )
      } else {
        captureException(err, { action: "organizations:create" })
        setError("Unable to create organization. Please try again.")
      }
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create organization</DialogTitle>
          <DialogDescription>
            Workspaces isolate your team members, saved users, and
            conversations.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Organization name
            <Input
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Acme Support"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Slug (optional)
            <Input
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="acme-support"
            />
          </label>

          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || name.trim().length < 2}>
              {isPending && <Loader2 className="animate-spin" />}
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
