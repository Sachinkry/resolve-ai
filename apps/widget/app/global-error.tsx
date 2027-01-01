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
    captureException(error, { boundary: "widget:global-error" })
  }, [error])

  return (
    <html lang="en">
      <body>
        <ErrorFallback
          title="Widget error"
          description="Unable to load the support widget."
          onRetry={retry}
        />
      </body>
    </html>
  )
}
