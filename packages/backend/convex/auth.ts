import {
  createClient,
  type CreateAuth,
  type GenericCtx,
} from "@convex-dev/better-auth"
import { convex } from "@convex-dev/better-auth/plugins"
import { betterAuth } from "better-auth/minimal"

import { components } from "./_generated/api"
import type { DataModel } from "./_generated/dataModel"
import { env, query } from "./_generated/server"
import authConfig from "./auth.config"

const siteUrl = env.SITE_URL ?? "http://localhost:3000"

export const authComponent = createClient<DataModel>(components.betterAuth)

/** Create a Better Auth instance bound to the given Convex request context. */
export const createAuth: CreateAuth<DataModel> = (
  ctx: GenericCtx<DataModel>,
) => {
  const googleClientId = env.GOOGLE_CLIENT_ID
  const googleClientSecret = env.GOOGLE_CLIENT_SECRET

  return betterAuth({
    baseURL: siteUrl,
    trustedOrigins: [siteUrl],
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    ...(googleClientId && googleClientSecret
      ? {
          socialProviders: {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
            },
          },
        }
      : {}),
    plugins: [convex({ authConfig })],
  })
}

/** Return the currently authenticated Better Auth user, or null when signed out. */
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return (await authComponent.safeGetAuthUser(ctx)) ?? null
  },
})

/** Report whether Google OAuth credentials are configured. */
export const getAuthProviders = query({
  args: {},
  handler: async () => {
    return {
      google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    }
  },
})
