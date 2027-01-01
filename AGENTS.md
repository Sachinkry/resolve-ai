<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Project Conventions

### Folder Structure (`apps/web`)
- Organize feature UI under `apps/web/modules/<feature>/ui/` with `components/`, `layouts/`, and `views/` subdirectories (e.g. `modules/auth/ui/{components,layouts,views}`, `modules/dashboard/ui/{components,layouts,views}`).
- Keep `apps/web/app/` thin: use Next.js route groups like `(auth)/` and `(dashboard)/`, where `layout.tsx` and `page.tsx` only import from `@/modules/<feature>/ui/...`.
- Keep `apps/web/components/` for app-wide providers (`providers.tsx`, `theme-provider.tsx`) and put shared UI primitives in `packages/ui` (`@workspace/ui`).

### Environment Variables
- Use a single root `.env.local` for all workspaces (`apps/web`, `apps/widget`, `packages/backend`). Do not scatter per-app `.env.local` files.
- Store Convex backend secrets and OAuth keys on Convex (`pnpm --filter @workspace/backend run convex:env set <KEY> <VALUE>`) and document all keys in `.env.example`.

### Git Workflow
- Every new feature or change must be done in a new branch and pushed to GitHub. Do **not** open or merge a PR unless explicitly instructed by the user; when instructed, check CodeRabbit / PR checks before merging into `main`.
