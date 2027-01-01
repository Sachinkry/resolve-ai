"use client"

import * as React from "react"
import { ErrorFallback } from "@workspace/ui/components/error-fallback"
import { captureException } from "@workspace/ui/lib/error-tracking"

export default function Error({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  React.useEffect(() => {
    captureException(error, { boundary: "widget:error" })
  }, [error])

  return <ErrorFallback onRetry={retry} />
}
