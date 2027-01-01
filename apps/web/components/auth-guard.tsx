"use client"

import * as React from "react"
import { api } from "@workspace/backend/convex/_generated/api"
import { useConvexAuth, useQuery } from "convex/react"
import { Loader2 } from "lucide-react"

import { AuthCard } from "@/components/auth-card"
import { authClient } from "@/lib/auth-client"

/** Renders the sign-in card when signed out, or protected children when authenticated. */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const { isAuthenticated, isLoading: isConvexLoading } = useConvexAuth()
  const canQueryConvex = Boolean(session) && isAuthenticated
  const currentUser = useQuery(
    api.auth.getCurrentUser,
    canQueryConvex ? {} : "skip",
  )

  const isChecking =
    isSessionPending ||
    (Boolean(session) && isConvexLoading) ||
    (canQueryConvex && currentUser === undefined)
  const isAllowed = canQueryConvex && Boolean(currentUser)

  if (isChecking) {
    return (
      <main className="flex min-h-svh items-center justify-center p-6">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </main>
    )
  }

  if (!isAllowed) {
    return (
      <main className="flex min-h-svh items-center justify-center p-6">
        <AuthCard mode="sign-in" />
      </main>
    )
  }

  return <>{children}</>
}
