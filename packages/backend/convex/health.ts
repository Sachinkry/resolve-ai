import { query } from "./_generated/server"

/** Basic health check query for verifying Convex connectivity. */
export const ping = query({
  args: {},
  handler: async () => {
    return { status: "ok" as const }
  },
})
