"use client"

import * as React from "react"
import { AlertTriangle, RotateCcw } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

/** Shared error boundary fallback UI with retry action. */
export function ErrorFallback({
  title = "Something went wrong",
  description = "An unexpected error occurred. Please try again.",
  onRetry,
}: {
  title?: string
  description?: string
  onRetry?: () => void
}) {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="text-destructive mb-2 flex items-center gap-2">
            <AlertTriangle className="size-5" />
            <CardTitle>{title}</CardTitle>
          </div>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        {onRetry && (
          <CardContent>
            <Button type="button" onClick={onRetry}>
              <RotateCcw />
              Try again
            </Button>
          </CardContent>
        )}
      </Card>
    </main>
  )
}
