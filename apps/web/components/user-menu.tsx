"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { Loader2, LogOut } from "lucide-react"

import { authClient } from "@/lib/auth-client"

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "?"
  const parts = source.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

/** Compact signed-in user summary with a sign-out button. */
export function UserMenu({
  user,
}: {
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
  }
}) {
  const router = useRouter()
  const [isPending, setIsPending] = React.useState(false)

  async function handleSignOut() {
    setIsPending(true)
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
      setIsPending(false)
    }
  }

  return (
    <div className="bg-card border-border flex items-center justify-between gap-3 rounded-lg border p-3">
      <div className="flex min-w-0 items-center gap-3">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name ?? user.email ?? "User avatar"}
            className="size-8 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium">
            {getInitials(user.name, user.email)}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {user.name || "Signed in user"}
          </p>
          {user.email && (
            <p className="text-muted-foreground truncate text-xs">
              {user.email}
            </p>
          )}
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={handleSignOut}
      >
        {isPending ? <Loader2 className="animate-spin" /> : <LogOut />}
        Sign out
      </Button>
    </div>
  )
}
