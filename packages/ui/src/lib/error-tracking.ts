export type ErrorContext = Record<string, unknown>

/**
 * Report an unexpected error with structured context.
 * Centralizes client/server error tracking so an external provider (e.g. Sentry)
 * can be wired in from one place.
 */
export function captureException(error: unknown, context?: ErrorContext) {
  const normalized =
    error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
          digest:
            "digest" in error && typeof error.digest === "string"
              ? error.digest
              : undefined,
        }
      : { message: String(error) }

  console.error("[error-tracking]", {
    ...normalized,
    ...context,
    timestamp: new Date().toISOString(),
  })
}
