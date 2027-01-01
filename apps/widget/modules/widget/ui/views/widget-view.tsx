"use client"

import { api } from "@workspace/backend/convex/_generated/api"
import { Badge } from "@workspace/ui/components/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { useQuery } from "convex/react"

/** Embeddable customer support widget entrypoint view. */
export function WidgetView() {
  const health = useQuery(api.health.ping)

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Resolve AI Widget</CardTitle>
            <Badge variant={health?.status === "ok" ? "secondary" : "outline"}>
              {health?.status === "ok" ? "Connected" : "Connecting..."}
            </Badge>
          </div>
          <CardDescription>
            Embeddable support widget ready for customer conversations.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Widget UI will mount here once conversation features are added.
        </CardContent>
      </Card>
    </main>
  )
}
