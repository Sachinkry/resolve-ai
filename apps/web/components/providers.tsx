"use client"

import * as React from "react"
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { ConvexReactClient } from "convex/react"

import { ThemeProvider } from "@/components/theme-provider"
import { authClient } from "@/lib/auth-client"

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null

/** Root client providers for Convex, Better Auth, tooltips, and theme state. */
export function Providers({
  children,
  initialToken,
}: {
  children: React.ReactNode
  initialToken?: string | null
}) {
  const content = (
    <ThemeProvider>
      <TooltipProvider>{children}</TooltipProvider>
    </ThemeProvider>
  )

  if (!convex) {
    return content
  }

  return (
    <ConvexBetterAuthProvider
      client={convex}
      authClient={authClient}
      initialToken={initialToken}
    >
      {content}
    </ConvexBetterAuthProvider>
  )
}
