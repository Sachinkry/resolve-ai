import { existsSync } from "node:fs"
import path from "node:path"
import type { NextConfig } from "next"

const rootEnvPath = path.resolve(import.meta.dirname, "../../.env.local")
if (existsSync(rootEnvPath)) {
  process.loadEnvFile(rootEnvPath)
}

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/math", "@workspace/backend"],
  env: {
    NEXT_PUBLIC_CONVEX_URL: process.env.NEXT_PUBLIC_CONVEX_URL,
    NEXT_PUBLIC_CONVEX_SITE_URL: process.env.NEXT_PUBLIC_CONVEX_SITE_URL,
  },
}

export default nextConfig
