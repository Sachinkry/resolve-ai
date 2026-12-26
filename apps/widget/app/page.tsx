"use client"

import * as React from "react"
import { api } from "@workspace/backend/convex/_generated/api"
import { add } from "@workspace/math"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useMutation, useQuery } from "convex/react"

export default function Page() {
  const users = useQuery(api.users.getMany)
  const addUser = useMutation(api.users.add)
  const [name, setName] = React.useState("")
  const [isPending, setIsPending] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    setIsPending(true)
    try {
      await addUser({ name: trimmed })
      setName("")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="flex min-h-svh p-6">
      <div className="flex w-full max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
        <div>
          <h1 className="font-medium">Hello, apps/widget!</h1>
          <p className="text-muted-foreground text-xs">
            @workspace/math: add(1, 2) = {add(1, 2)}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter user name..."
          />
          <Button type="submit" disabled={isPending || !name.trim()}>
            Add User
          </Button>
        </form>
        <pre className="text-muted-foreground font-mono text-xs">
          {JSON.stringify(users, null, 2)}
        </pre>
        <div className="text-muted-foreground font-mono text-xs">
          (Press <kbd>d</kbd> to toggle dark mode)
        </div>
      </div>
    </div>
  )
}
