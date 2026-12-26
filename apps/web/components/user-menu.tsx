"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, buttonVariants } from "@workspace/ui/components/button"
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

/** Compact signed-in user summary with optional demo quota badge and sign-out button. */
export function UserMenu({
  user,
  demoQuota,
}: {
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
  }
  demoQuota?: {
    isDemo: boolean
    used: number
    limit: number | null
    remaining: number | null
  } | null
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
    <div className="bg-card border-border flex flex-col gap-3 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-3">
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
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-medium">
                {user.name || "Signed in user"}
              </p>
              {demoQuota?.isDemo && (
                <span className="bg-secondary text-secondary-foreground shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium">
                  Demo · {demoQuota.remaining}/{demoQuota.limit} left
                </span>
              )}
            </div>
            {user.email && !demoQuota?.isDemo && (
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

      {demoQuota?.isDemo && (
        <div className="bg-muted/60 flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs">
          <span className="text-muted-foreground">
            {demoQuota.remaining === 0
              ? "Demo action limit reached."
              : "Guest mode — your data is isolated and rate-limited."}
          </span>
          <Link
            href="/sign-up"
            className={buttonVariants({ variant: "link", size: "xs" })}
          >
            Create account
          </Link>
        </div>
      )}
    </div>
  )
}
