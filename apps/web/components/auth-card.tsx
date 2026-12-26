"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { api } from "@workspace/backend/convex/_generated/api"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useQuery } from "convex/react"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"

type AuthMode = "sign-in" | "sign-up"

/** Clerk-style email/password and optional OAuth authentication card. */
export function AuthCard({ mode }: { mode: AuthMode }) {
  const router = useRouter()
  const providers = useQuery(api.auth.getAuthProviders)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, setIsPending] = React.useState(false)
  const [pendingAction, setPendingAction] = React.useState<
    "google" | "github" | "demo" | null
  >(null)

  const isSignUp = mode === "sign-up"
  const hasSocialProviders = Boolean(providers?.google || providers?.github)
  const isBusy = isPending || pendingAction !== null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsPending(true)

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            callbackURL: "/",
          })
        : await authClient.signIn.email({
            email: email.trim(),
            password,
            callbackURL: "/",
          })

      if (result.error) {
        setError(result.error.message ?? "Authentication failed.")
        return
      }

      router.push("/")
      router.refresh()
    } catch {
      setError("Unable to reach the auth server. Check your Convex env setup.")
    } finally {
      setIsPending(false)
    }
  }

  async function handleSocialSignIn(provider: "google" | "github") {
    setError(null)
    setPendingAction(provider)

    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: "/",
      })

      if (result?.error) {
        setError(result.error.message ?? `Failed to sign in with ${provider}.`)
        setPendingAction(null)
      }
    } catch {
      setError(`Unable to start ${provider} sign-in.`)
      setPendingAction(null)
    }
  }

  async function handleDemoSignIn() {
    setError(null)
    setPendingAction("demo")

    try {
      const result = await authClient.signIn.anonymous()

      if (result?.error) {
        setError(
          result.error.status === 429
            ? "Too many demo sessions started from this IP. Please try again later or create a free account."
            : (result.error.message ?? "Demo access is currently unavailable."),
        )
        setPendingAction(null)
        return
      }

      router.push("/")
      router.refresh()
    } catch {
      setError("Unable to start a demo session. Please try again later.")
      setPendingAction(null)
    }
  }

  return (
    <div className="bg-card text-card-foreground border-border w-full max-w-sm rounded-xl border p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-1 text-center">
        <h1 className="text-xl font-semibold tracking-tight">
          {isSignUp ? "Create your account" : "Welcome back"}
        </h1>
        <p className="text-muted-foreground text-sm">
          {isSignUp
            ? "Sign up to get started with Resolve AI"
            : "Sign in to continue to Resolve AI"}
        </p>
      </div>

      {hasSocialProviders && (
        <>
          <div className="flex flex-col gap-2">
            {providers?.google && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={isBusy}
                onClick={() => handleSocialSignIn("google")}
              >
                {pendingAction === "google" && (
                  <Loader2 className="animate-spin" />
                )}
                Continue with Google
              </Button>
            )}
            {providers?.github && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={isBusy}
                onClick={() => handleSocialSignIn("github")}
              >
                {pendingAction === "github" && (
                  <Loader2 className="animate-spin" />
                )}
                Continue with GitHub
              </Button>
            )}
          </div>
          <div className="my-5 flex items-center gap-3">
            <span className="bg-border h-px flex-1" />
            <span className="text-muted-foreground text-xs uppercase">or</span>
            <span className="bg-border h-px flex-1" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {isSignUp && (
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Name
            <Input
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Jane Doe"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Email
          <Input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Password
          <Input
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? 8 : undefined}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={isSignUp ? "At least 8 characters" : "••••••••"}
          />
        </label>

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isBusy}>
          {isPending && <Loader2 className="animate-spin" />}
          {isSignUp ? "Create account" : "Sign in"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="bg-border h-px flex-1" />
        <span className="text-muted-foreground text-xs uppercase">or</span>
        <span className="bg-border h-px flex-1" />
      </div>

      <div className="flex flex-col gap-1.5">
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={isBusy}
          onClick={handleDemoSignIn}
        >
          {pendingAction === "demo" && <Loader2 className="animate-spin" />}
          Continue as Demo Guest
        </Button>
        <p className="text-muted-foreground text-center text-xs">
          Isolated guest session · limited to 5 actions &amp; 3 sessions/hour
        </p>
      </div>

      <p className="text-muted-foreground mt-6 text-center text-sm">
        {isSignUp ? "Already have an account? " : "Don't have an account? "}
        <Link
          href={isSignUp ? "/sign-in" : "/sign-up"}
          className="text-foreground font-medium underline underline-offset-4"
        >
          {isSignUp ? "Sign in" : "Sign up"}
        </Link>
      </p>
    </div>
  )
}
