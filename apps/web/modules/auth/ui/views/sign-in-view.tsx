import { AuthCard } from "@/modules/auth/ui/components/auth-card"

/** Sign-in view rendered on /sign-in and inline when unauthenticated. */
export function SignInView() {
  return <AuthCard mode="sign-in" />
}
