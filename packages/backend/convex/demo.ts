import { ConvexError } from "convex/values"

import type { MutationCtx } from "./_generated/server"
import { internalMutation, query } from "./_generated/server"
import { authComponent } from "./auth"

export const MAX_DEMO_ACTIONS = 5
export const MAX_GLOBAL_DEMO_SIGNUPS_PER_HOUR = 20
const HOUR_MS = 60 * 60 * 1000
const GLOBAL_SIGNUPS_KEY = "global_demo_signups"

/** Atomically enforce the global hourly cap on new demo/anonymous sessions. */
export const reserveDemoSlot = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now()
    const existing = await ctx.db
      .query("demoRateLimits")
      .withIndex("by_key", (q) => q.eq("key", GLOBAL_SIGNUPS_KEY))
      .unique()

    if (!existing) {
      await ctx.db.insert("demoRateLimits", {
        key: GLOBAL_SIGNUPS_KEY,
        count: 1,
        windowStart: now,
      })
      return { allowed: true }
    }

    if (now - existing.windowStart >= HOUR_MS) {
      await ctx.db.patch("demoRateLimits", existing._id, {
        count: 1,
        windowStart: now,
      })
      return { allowed: true }
    }

    if (existing.count >= MAX_GLOBAL_DEMO_SIGNUPS_PER_HOUR) {
      throw new ConvexError(
        "Demo access is temporarily at capacity. Please create a free account or try again later.",
      )
    }

    await ctx.db.patch("demoRateLimits", existing._id, {
      count: existing.count + 1,
    })
    return { allowed: true }
  },
})

/** Atomically check and consume one action from a demo user's quota. */
export async function consumeDemoActionIfNeeded(
  ctx: MutationCtx,
  user: { _id: string; isAnonymous?: boolean | null },
) {
  if (!user.isAnonymous) {
    return
  }

  const existing = await ctx.db
    .query("demoUsage")
    .withIndex("by_userId", (q) => q.eq("userId", user._id))
    .unique()

  const used = existing?.actionCount ?? 0
  if (used >= MAX_DEMO_ACTIONS) {
    throw new ConvexError(
      `Demo limit reached (${MAX_DEMO_ACTIONS}/${MAX_DEMO_ACTIONS} actions used). Create a free account to continue.`,
    )
  }

  if (existing) {
    await ctx.db.patch("demoUsage", existing._id, {
      actionCount: used + 1,
    })
  } else {
    await ctx.db.insert("demoUsage", {
      userId: user._id,
      actionCount: 1,
    })
  }
}

/** Return the signed-in user's demo action quota status. */
export const getQuota = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx)
    if (!user) {
      return null
    }

    if (!user.isAnonymous) {
      return {
        isDemo: false,
        used: 0,
        limit: null,
        remaining: null,
      }
    }

    const usage = await ctx.db
      .query("demoUsage")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique()

    const used = usage?.actionCount ?? 0
    return {
      isDemo: true,
      used,
      limit: MAX_DEMO_ACTIONS,
      remaining: Math.max(0, MAX_DEMO_ACTIONS - used),
    }
  },
})
