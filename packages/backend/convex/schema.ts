import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  users: defineTable({
    name: v.string(),
    ownerId: v.optional(v.string()),
  }).index("by_owner", ["ownerId"]),
  messages: defineTable({
    conversationId: v.string(),
    author: v.union(v.literal("customer"), v.literal("ai"), v.literal("human")),
    body: v.string(),
  }).index("by_conversation", ["conversationId"]),
  demoUsage: defineTable({
    userId: v.string(),
    actionCount: v.number(),
  }).index("by_userId", ["userId"]),
  demoRateLimits: defineTable({
    key: v.string(),
    count: v.number(),
    windowStart: v.number(),
  }).index("by_key", ["key"]),
})
