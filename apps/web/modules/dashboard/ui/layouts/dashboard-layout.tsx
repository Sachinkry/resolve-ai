import * as React from "react"

import { AuthGuard } from "@/modules/auth/ui/components/auth-guard"

/** Protected layout wrapper for authenticated dashboard views. */
export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>
}
