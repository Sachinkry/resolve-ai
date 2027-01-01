import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  organizations: defineTable({
    name: v.string(),
    slug: v.string(),
    createdBy: v.string(),
  }).index("by_slug", ["slug"]),
  organizationMembers: defineTable({
    organizationId: v.id("organizations"),
    userId: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    role: v.union(v.literal("owner"), v.literal("admin"), v.literal("member")),
  })
    .index("by_org", ["organizationId"])
    .index("by_user", ["userId"])
    .index("by_org_and_user", ["organizationId", "userId"]),
  userPreferences: defineTable({
    userId: v.string(),
    activeOrganizationId: v.optional(v.id("organizations")),
  }).index("by_user", ["userId"]),
  users: defineTable({
    name: v.string(),
    ownerId: v.optional(v.string()),
    organizationId: v.optional(v.id("organizations")),
  })
    .index("by_owner", ["ownerId"])
    .index("by_org", ["organizationId"]),
  messages: defineTable({
    conversationId: v.string(),
    organizationId: v.optional(v.id("organizations")),
    author: v.union(v.literal("customer"), v.literal("ai"), v.literal("human")),
    body: v.string(),
  }).index("by_conversation", ["conversationId"]),
})
