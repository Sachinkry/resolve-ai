# Resolve AI — Monorepo

Next.js + TypeScript monorepo built on:

- **pnpm** — package manager (`pnpm-workspace.yaml`)
- **Turborepo** — monorepo build system & task runner (`turbo.json`)
- **shadcn/ui** — shared component library (`packages/ui`)

## Workspace Layout

| Path | Package Name | Purpose |
|---|---|---|
| `apps/web` | `web` | Primary Next.js app (`http://localhost:3000`) |
| `apps/widget` | `widget` | Secondary Next.js app (`http://localhost:3001`) |
| `packages/ui` | `@workspace/ui` | Shared `shadcn/ui` components & Tailwind styles |
| `packages/math` | `@workspace/math` | Compiled shared TypeScript package (`dist/`) |
| `packages/eslint-config` | `@workspace/eslint-config` | Shared ESLint flat configs |
| `packages/typescript-config` | `@workspace/typescript-config` | Shared `tsconfig` presets |

---

## Adding & Using `shadcn/ui` Components

Add shared primitives into `@workspace/ui`:

```bash
pnpm --filter @workspace/ui exec shadcn add input -y
# or from repo root targeting an app (still places primitives in packages/ui/src/components):
pnpm dlx shadcn@latest add button -c apps/web
```

Import them in `apps/web` or `apps/widget`:

```tsx
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
```

---

## Monorepo Setup Playbook (For Future Projects)

Use this checklist when spinning up a new project with the same stack so you don't hit the common setup gotchas.

### 1. One-Time Machine Setup
1. Install/update `pnpm` (macOS Homebrew): `brew install pnpm` (or `brew upgrade pnpm`).
2. Configure global `pnpm` bin directory in `~/.zshrc`:
   ```bash
   pnpm setup
   source ~/.zshrc
   ```
3. Install `turbo` globally via `pnpm`:
   ```bash
   pnpm add -g turbo
   ```

### 2. Initialize the Monorepo
1. Run `pnpm dlx shadcn@latest init` **inside** the target project directory (choose the Next.js monorepo template).
2. In root `package.json`:
   - Confirm `"name"` matches your project (not a leftover template/folder name).
   - Pin `"packageManager": "pnpm@<version>"` to match `pnpm -v` so `pnpm` does not prompt to switch versions or recreate `node_modules`.
3. Run `pnpm install` from the repo root.

### 3. Adding Another Next.js App (e.g., `apps/widget`)
1. Scaffold or copy `apps/<app-name>` from `apps/web`.
2. **Delete any copied `.next/` folder** (`rm -rf apps/<app-name>/.next`) so it does not inherit a live `.next/dev/lock` PID from `apps/web`.
3. In `apps/<app-name>/package.json`:
   - Set a unique `"name"` (e.g., `"widget"`).
   - Give `"dev"` and `"start"` a unique port so `turbo dev` does not collide on `:3000`:
     ```json
     "dev": "next dev --port 3001",
     "start": "next start --port 3001"
     ```
4. Run `pnpm install` from the repo root so `pnpm-lock.yaml` registers the new workspace app.
5. **Restart `turbo dev`** (`Ctrl+C` then `turbo dev` / `pnpm dev`) — a running Turbo session snapshots packages at startup and won't show newly added apps until restarted.

### 4. Adding a Shared Internal Package (e.g., `packages/math`)
Create `packages/<pkg>/` with:
- `package.json` (`"name": "@workspace/<pkg>"`, `"type": "module"`, `"private": true`, `lint` / `format` / `typecheck` scripts)
- `tsconfig.json` extending `@workspace/typescript-config/base.json` (avoid `compilerOptions.paths` inside shared packages)
- `eslint.config.js` re-exporting `@workspace/eslint-config/base`
- `src/index.ts`

Choose between **Compiled** (recommended if consumed by both bundlers and Node services) or **Just-in-Time (JIT)**:

- **Compiled Package (current `packages/math` setup):**
  - `tsconfig.json`: add `"outDir": "dist"` and `"rootDir": "src"`.
  - `package.json`: add `"build": "tsc"`, `"dev": "tsc --watch --preserveWatchOutput"`, and point `"exports"` to `./dist/index.d.ts` and `./dist/index.js`.
  - `turbo.json`: include `"dist/**"` in `tasks.build.outputs` and keep `"dependsOn": ["^build"]` on `build`.
- **JIT Package (zero build step, bundler-only):**
  - Point `"exports"` directly to `./src/index.ts` and omit `"outDir"` / `"build"`.

Wire the package into consuming apps:
1. Add `"@workspace/<pkg>": "workspace:*"` to `apps/<app>/package.json`.
2. Add `"@workspace/<pkg>"` to `transpilePackages` in `apps/<app>/next.config.ts`.
3. Run `pnpm install` from the repo root.

### 5. Day-to-Day Verification Commands
```bash
pnpm dev        # Runs web (:3000), widget (:3001), and math tsc --watch via turbo
pnpm typecheck  # Type-checks all apps and packages
pnpm lint       # Runs ESLint across all apps and packages
pnpm build      # Builds packages (dist/**) then Next.js apps (.next/**)
```
