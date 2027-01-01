"use client"

import * as React from "react"
import { api } from "@workspace/backend/convex/_generated/api"
import { useConvexAuth, useQuery } from "convex/react"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { AuthCard } from "@/modules/auth/ui/components/auth-card"
import { AuthLayout } from "@/modules/auth/ui/layouts/auth-layout"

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
      <AuthLayout>
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </AuthLayout>
    )
  }

  if (!isAllowed) {
    return (
      <AuthLayout>
        <AuthCard mode="sign-in" />
      </AuthLayout>
    )
  }

  return <>{children}</>
}
