import { v } from "convex/values"

import { mutation, query } from "./_generated/server"
import { authComponent } from "./auth"
import { getActiveOrganizationId } from "./organizations"

/** Return up to 100 users scoped to the active organization (or personal account). */
export const getMany = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx)
    if (!user) {
      return []
    }

    const activeOrgId = await getActiveOrganizationId(ctx, user._id)
    if (activeOrgId) {
      return await ctx.db
        .query("users")
        .withIndex("by_org", (q) => q.eq("organizationId", activeOrgId))
        .take(100)
    }

    return await ctx.db
      .query("users")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .take(100)
  },
})

/** Insert a user scoped to the active organization (or personal account). */
export const add = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)
    const activeOrgId = await getActiveOrganizationId(ctx, user._id)

    return await ctx.db.insert("users", {
      name: args.name,
      ownerId: user._id,
      ...(activeOrgId ? { organizationId: activeOrgId } : {}),
    })
  },
})
