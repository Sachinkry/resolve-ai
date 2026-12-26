"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useConvexAuth } from "convex/react"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"

/** Client-side auth gate that waits for a verified session before rendering children. */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const { isAuthenticated, isLoading: isConvexLoading } = useConvexAuth()

  const isChecking = isSessionPending || (Boolean(session) && isConvexLoading)
  const isAllowed = Boolean(session) && isAuthenticated

  React.useEffect(() => {
    if (!isChecking && !isAllowed) {
      router.replace("/sign-in")
    }
  }, [isChecking, isAllowed, router])

  if (!isAllowed) {
    return (
      <main className="flex min-h-svh items-center justify-center p-6">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </main>
    )
  }

  return <>{children}</>
}
