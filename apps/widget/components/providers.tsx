"use client"

import * as React from "react"
import { ConvexProvider, ConvexReactClient } from "convex/react"

import { ThemeProvider } from "@/components/theme-provider"

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null

/** Root client providers for Convex and theme state. */
export function Providers({ children }: { children: React.ReactNode }) {
  const content = <ThemeProvider>{children}</ThemeProvider>

  if (!convex) {
    return content
  }

  return <ConvexProvider client={convex}>{content}</ConvexProvider>
}
