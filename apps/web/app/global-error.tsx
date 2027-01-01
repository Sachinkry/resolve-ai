"use client"

import * as React from "react"
import { ErrorFallback } from "@workspace/ui/components/error-fallback"
import { captureException } from "@workspace/ui/lib/error-tracking"

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  React.useEffect(() => {
    captureException(error, { boundary: "web:global-error" })
  }, [error])

  return (
    <html lang="en">
      <body>
        <ErrorFallback
          title="Application error"
          description="A critical error occurred. Reload or try again."
          onRetry={retry}
        />
      </body>
    </html>
  )
}
