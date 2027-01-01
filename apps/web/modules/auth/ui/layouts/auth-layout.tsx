import * as React from "react"

/** Centered layout wrapper for authentication views. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      {children}
    </main>
  )
}
