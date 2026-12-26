import {
  createClient,
  type CreateAuth,
  type GenericCtx,
} from "@convex-dev/better-auth"
import { convex } from "@convex-dev/better-auth/plugins"
import { isRunMutationCtx } from "@convex-dev/better-auth/utils"
import { betterAuth } from "better-auth/minimal"
import { anonymous } from "better-auth/plugins"

import { components, internal } from "./_generated/api"
import type { DataModel } from "./_generated/dataModel"
import { env, query } from "./_generated/server"
import authConfig from "./auth.config"

const siteUrl = env.SITE_URL ?? "http://localhost:3000"

function getSocialProviders() {
  const googleClientId = env.GOOGLE_CLIENT_ID
  const googleClientSecret = env.GOOGLE_CLIENT_SECRET
  const githubClientId = env.GITHUB_CLIENT_ID
  const githubClientSecret = env.GITHUB_CLIENT_SECRET

  return {
    ...(googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {}),
    ...(githubClientId && githubClientSecret
      ? {
          github: {
            clientId: githubClientId,
            clientSecret: githubClientSecret,
          },
        }
      : {}),
  }
}

export const authComponent = createClient<DataModel>(components.betterAuth)

/** Create a Better Auth instance bound to the given Convex request context. */
export const createAuth: CreateAuth<DataModel> = (
  ctx: GenericCtx<DataModel>,
) => {
  return betterAuth({
    baseURL: siteUrl,
    trustedOrigins: [siteUrl],
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    socialProviders: getSocialProviders(),
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/anonymous": {
          window: 3600,
          max: 3,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (user.isAnonymous && isRunMutationCtx(ctx)) {
              await ctx.runMutation(internal.demo.reserveDemoSlot, {})
            }
            return { data: user }
          },
        },
      },
    },
    plugins: [
      anonymous({
        emailDomainName: "demo.resolve-ai.invalid",
        generateName: () => "Demo Guest",
      }),
      convex({ authConfig }),
    ],
  })
}

/** Return the currently authenticated Better Auth user, or null when signed out. */
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return (await authComponent.safeGetAuthUser(ctx)) ?? null
  },
})

/** Report which optional OAuth providers have credentials configured. */
export const getAuthProviders = query({
  args: {},
  handler: async () => {
    return {
      google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
      github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
    }
  },
})
