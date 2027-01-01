import { ConvexError, v } from "convex/values"

import { components } from "./_generated/api"
import type { Id } from "./_generated/dataModel"
import type { MutationCtx, QueryCtx } from "./_generated/server"
import { mutation, query } from "./_generated/server"
import { authComponent } from "./auth"

function normalizeSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

async function requireMembership(
  ctx: QueryCtx | MutationCtx,
  userId: string,
  organizationId: Id<"organizations">,
) {
  const membership = await ctx.db
    .query("organizationMembers")
    .withIndex("by_org_and_user", (q) =>
      q.eq("organizationId", organizationId).eq("userId", userId),
    )
    .unique()

  if (!membership) {
    throw new ConvexError("You do not have access to this organization.")
  }

  return membership
}

async function upsertActiveOrg(
  ctx: MutationCtx,
  userId: string,
  organizationId: Id<"organizations"> | undefined,
) {
  const pref = await ctx.db
    .query("userPreferences")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .unique()

  if (pref) {
    await ctx.db.patch("userPreferences", pref._id, {
      activeOrganizationId: organizationId,
    })
  } else {
    await ctx.db.insert("userPreferences", {
      userId,
      activeOrganizationId: organizationId,
    })
  }
}

/** Resolve the current user's active organization id, or null if none exists. */
export async function getActiveOrganizationId(
  ctx: QueryCtx | MutationCtx,
  userId: string,
): Promise<Id<"organizations"> | null> {
  const pref = await ctx.db
    .query("userPreferences")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .unique()

  if (pref?.activeOrganizationId) {
    const membership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org_and_user", (q) =>
        q
          .eq("organizationId", pref.activeOrganizationId!)
          .eq("userId", userId),
      )
      .unique()

    if (membership) {
      return pref.activeOrganizationId
    }
  }

  const firstMembership = await ctx.db
    .query("organizationMembers")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .first()

  return firstMembership?.organizationId ?? null
}

/** List all organizations the signed-in user belongs to plus the active selection. */
export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx)
    if (!user) {
      return {
        organizations: [],
        activeOrganizationId: null,
        activeOrganization: null,
        maxOrganizations: MAX_ORGS_PER_USER,
      }
    }

    const memberships = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .take(50)

    const orgDocs = await Promise.all(
      memberships.map(async (membership) => {
        const org = await ctx.db.get("organizations", membership.organizationId)
        if (!org) return null
        return {
          _id: org._id,
          name: org.name,
          slug: org.slug,
          role: membership.role,
        }
      }),
    )

    const organizations = orgDocs.filter(
      (item): item is NonNullable<typeof item> => item !== null,
    )
    const activeId = await getActiveOrganizationId(ctx, user._id)
    const activeOrganization =
      organizations.find((org) => org._id === activeId) ??
      organizations[0] ??
      null

    return {
      organizations,
      activeOrganizationId: activeOrganization?._id ?? null,
      activeOrganization,
      maxOrganizations: MAX_ORGS_PER_USER,
    }
  },
})

export const MAX_ORGS_PER_USER = 1

/** Create a new organization, add the creator as owner, and make it active. */
export const create = mutation({
  args: {
    name: v.string(),
    slug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)

    const existingMembership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first()

    if (existingMembership) {
      throw new ConvexError(
        "Organization limit reached (1 organization per user for now).",
      )
    }

    const name = args.name.trim()
    if (name.length < 2 || name.length > 60) {
      throw new ConvexError(
        "Organization name must be between 2 and 60 characters.",
      )
    }

    const explicitSlug = args.slug ? normalizeSlug(args.slug) : ""
    let slug = explicitSlug || normalizeSlug(name)
    if (slug.length < 2) {
      slug = `org-${Date.now().toString(36)}`
    }

    const existing = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique()

    if (existing) {
      if (explicitSlug) {
        throw new ConvexError("An organization with that slug already exists.")
      }
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`
    }

    const organizationId = await ctx.db.insert("organizations", {
      name,
      slug,
      createdBy: user._id,
    })

    await ctx.db.insert("organizationMembers", {
      organizationId,
      userId: user._id,
      email: user.email,
      name: user.name,
      role: "owner",
    })

    await upsertActiveOrg(ctx, user._id, organizationId)

    return organizationId
  },
})

/** Switch the signed-in user's active organization. */
export const setActive = mutation({
  args: {
    organizationId: v.id("organizations"),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)
    await requireMembership(ctx, user._id, args.organizationId)
    await upsertActiveOrg(ctx, user._id, args.organizationId)
  },
})

/** Rename an organization (requires owner or admin). */
export const rename = mutation({
  args: {
    organizationId: v.id("organizations"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)
    const membership = await requireMembership(
      ctx,
      user._id,
      args.organizationId,
    )
    if (membership.role !== "owner" && membership.role !== "admin") {
      throw new ConvexError("Only owners or admins can rename an organization.")
    }

    const name = args.name.trim()
    if (name.length < 2 || name.length > 60) {
      throw new ConvexError(
        "Organization name must be between 2 and 60 characters.",
      )
    }

    await ctx.db.patch("organizations", args.organizationId, { name })
  },
})

/** List members of an organization the signed-in user belongs to. */
export const listMembers = query({
  args: {
    organizationId: v.id("organizations"),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.safeGetAuthUser(ctx)
    if (!user) {
      return []
    }

    await requireMembership(ctx, user._id, args.organizationId)
    return await ctx.db
      .query("organizationMembers")
      .withIndex("by_org", (q) => q.eq("organizationId", args.organizationId))
      .take(100)
  },
})

/** Add an existing user to an organization by email (requires owner or admin). */
export const addMemberByEmail = mutation({
  args: {
    organizationId: v.id("organizations"),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("member")),
  },
  handler: async (ctx, args) => {
    const actor = await authComponent.getAuthUser(ctx)
    const actorMembership = await requireMembership(
      ctx,
      actor._id,
      args.organizationId,
    )
    if (actorMembership.role !== "owner" && actorMembership.role !== "admin") {
      throw new ConvexError("Only owners or admins can add members.")
    }

    const email = args.email.trim().toLowerCase()
    if (!email) {
      throw new ConvexError("Email is required.")
    }

    const targetUser = (await ctx.runQuery(
      components.betterAuth.adapter.findOne,
      {
        model: "user",
        where: [{ field: "email", value: email }],
      },
    )) as { _id: string; email: string; name?: string | null } | null

    if (!targetUser) {
      throw new ConvexError(
        "No account found with that email. Ask them to sign up first.",
      )
    }

    const existing = await ctx.db
      .query("organizationMembers")
      .withIndex("by_org_and_user", (q) =>
        q
          .eq("organizationId", args.organizationId)
          .eq("userId", targetUser._id),
      )
      .unique()

    if (existing) {
      throw new ConvexError("That user is already a member of this organization.")
    }

    return await ctx.db.insert("organizationMembers", {
      organizationId: args.organizationId,
      userId: targetUser._id,
      email: targetUser.email,
      name: targetUser.name ?? undefined,
      role: args.role,
    })
  },
})

/** Remove a member from an organization (cannot remove the last owner). */
export const removeMember = mutation({
  args: {
    organizationId: v.id("organizations"),
    memberId: v.id("organizationMembers"),
  },
  handler: async (ctx, args) => {
    const actor = await authComponent.getAuthUser(ctx)
    const actorMembership = await requireMembership(
      ctx,
      actor._id,
      args.organizationId,
    )
    if (actorMembership.role !== "owner" && actorMembership.role !== "admin") {
      throw new ConvexError("Only owners or admins can remove members.")
    }

    const target = await ctx.db.get("organizationMembers", args.memberId)
    if (!target || target.organizationId !== args.organizationId) {
      throw new ConvexError("Member not found.")
    }

    if (target.role === "owner") {
      const members = await ctx.db
        .query("organizationMembers")
        .withIndex("by_org", (q) => q.eq("organizationId", args.organizationId))
        .take(100)
      const ownerCount = members.filter((m) => m.role === "owner").length
      if (ownerCount <= 1) {
        throw new ConvexError("Cannot remove the last organization owner.")
      }
    }

    await ctx.db.delete("organizationMembers", args.memberId)
  },
})
