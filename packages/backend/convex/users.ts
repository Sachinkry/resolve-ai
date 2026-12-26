import { v } from "convex/values"

import { mutation, query } from "./_generated/server"
import { authComponent } from "./auth"
import { consumeDemoActionIfNeeded } from "./demo"

/** Return up to 100 users owned by the signed-in account. */
export const getMany = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx)
    return await ctx.db
      .query("users")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .take(100)
  },
})

/** Insert a user scoped to the signed-in account (subject to demo quota). */
export const add = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)
    await consumeDemoActionIfNeeded(ctx, user)
    return await ctx.db.insert("users", {
      name: args.name,
      ownerId: user._id,
    })
  },
})
