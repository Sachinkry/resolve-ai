# Resolve AI

Production-oriented Next.js + TypeScript monorepo built on **pnpm**, **Turborepo**, and **shadcn/ui**.

| Layer | Choice | Config |
|---|---|---|
| Package Manager | `pnpm@12.30.1` (`workspace:*` protocol) | [pnpm-workspace.yaml](pnpm-workspace.yaml), [package.json](package.json) |
| Build & Task Orchestration | `turbo` (`2.11.x`) | [turbo.json](turbo.json) |
| UI Component System | `shadcn/ui` (`base-nova`, Tailwind CSS v4) | [packages/ui](packages/ui) |
| Runtime & Tooling | Next.js `16.5.1`, React `19.3.1`, TypeScript `5.x`, ESLint `10.x` | [packages/typescript-config](packages/typescript-config), [packages/eslint-config](packages/eslint-config) |

---

## Repository Structure

```text
resolve-ai/
├── apps/
│   ├── web/                          # Primary web app (Next.js, http://localhost:3000)
│   │   ├── app/                      # App Router entrypoints (layout.tsx, page.tsx)
│   │   ├── components/               # App-local components & ThemeProvider
│   │   ├── hooks/                    # App-local React hooks
│   │   ├── lib/                      # App-local utilities
│   │   ├── components.json           # shadcn CLI config -> writes primitives to @workspace/ui
│   │   ├── next.config.ts            # transpilePackages: ["@workspace/ui", "@workspace/math"]
│   │   └── package.json              # name: "web"
│   │
│   └── widget/                       # Embeddable widget app (Next.js, http://localhost:3001)
│       ├── app/                      # App Router entrypoints
│       ├── components/               # App-local components & ThemeProvider
│       ├── hooks/                    # App-local React hooks
│       ├── lib/                      # App-local utilities
│       ├── components.json           # shadcn CLI config -> writes primitives to @workspace/ui
│       ├── next.config.ts            # transpilePackages: ["@workspace/ui", "@workspace/math"]
│       └── package.json              # name: "widget" (dev/start bound to --port 3001)
│
├── packages/
│   ├── ui/                           # @workspace/ui — JIT shared shadcn/ui component library
│   │   ├── src/
│   │   │   ├── components/           # Shared primitives (button.tsx, input.tsx, ...)
│   │   │   ├── hooks/                # Shared UI hooks
│   │   │   ├── lib/                  # Shared helpers (cn, etc.)
│   │   │   └── styles/               # Global Tailwind v4 CSS tokens (globals.css)
│   │   ├── components.json
│   │   └── package.json              # Exports ./components/*, ./lib/*, ./hooks/*, ./globals.css
│   │
│   ├── math/                         # @workspace/math — Compiled shared TS package (src -> dist)
│   │   ├── src/index.ts              # Source modules
│   │   ├── tsconfig.json             # outDir: "dist", rootDir: "src"
│   │   └── package.json              # build: "tsc", dev: "tsc --watch --preserveWatchOutput"
│   │
│   ├── eslint-config/                # @workspace/eslint-config — Shared flat ESLint presets
│   │   ├── base.js
│   │   ├── next.js
│   │   └── react-internal.js
│   │
│   └── typescript-config/            # @workspace/typescript-config — Shared tsconfig presets
│       ├── base.json
│       ├── nextjs.json
│       └── react-library.json
│
├── package.json                      # Root scripts, devDependencies, packageManager pin
├── pnpm-workspace.yaml               # Workspaces: apps/*, packages/*; allowBuilds rules
├── pnpm-lock.yaml                    # Frozen dependency & workspace graph lockfile
├── turbo.json                        # Task DAG (^build, ^lint, ^typecheck, persistent dev)
├── tsconfig.json                     # Root editor TypeScript config
├── .prettierrc / .eslintrc.js        # Repo-wide formatting & lint defaults
└── AGENTS.md / CLAUDE.md             # Agent coding rules (Next.js version-specific guidance)
```

### Workspace Boundaries & Build Strategy

| Workspace | Package | Strategy | Exports | Notes |
|---|---|---|---|---|
| `apps/web` | `web` | Next.js App | — | Serves on `:3000`; consumes `@workspace/ui` & `@workspace/math` |
| `apps/widget` | `widget` | Next.js App | — | Serves on `:3001`; consumes `@workspace/ui` & `@workspace/math` |
| `packages/ui` | `@workspace/ui` | **JIT** (raw TS/TSX) | `./src/*` | Transpiled by Next.js/Turbopack; zero build step |
| `packages/math` | `@workspace/math` | **Compiled** (`tsc`) | `./dist/*` | Outputs `.js` + `.d.ts`; cached by Turbo (`dist/**`) |
| `packages/eslint-config` | `@workspace/eslint-config` | **Config** (JS) | `./base`, `./next-js`, `./react-internal` | Consumed by all packages & apps |
| `packages/typescript-config` | `@workspace/typescript-config` | **Config** (JSON) | `./*.json` | Consumed by all packages & apps |

---

## Quick Start

```bash
pnpm install    # Install workspace dependencies
pnpm dev        # Run web (:3000), widget (:3001), and @workspace/math watch via turbo
pnpm typecheck  # Type-check all apps and packages
pnpm lint       # Lint all apps and packages
pnpm build      # Build compiled packages (dist/**) then Next.js apps (.next/**)
```

---

## Working with `shadcn/ui`

Add shared UI primitives directly to `@workspace/ui`:

```bash
pnpm --filter @workspace/ui exec shadcn add dialog -y
# Or from repo root targeting an app (primitives still land in packages/ui/src/components):
pnpm dlx shadcn@latest add button -c apps/web
```

Import from `@workspace/ui` in `apps/web` or `apps/widget`:

```tsx
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
```

---

## New Monorepo Bootstrap Playbook

Repeatable checklist for spinning up future `pnpm` + `Turborepo` + `shadcn/ui` monorepos cleanly.

### 1. One-Time Machine Setup
1. Install/upgrade `pnpm` (`brew install pnpm` or `brew upgrade pnpm`).
2. Configure `PNPM_HOME` in `~/.zshrc` and reload:
   ```bash
   pnpm setup
   source ~/.zshrc
   ```
3. Install `turbo` globally so `turbo` commands work in any directory:
   ```bash
   pnpm add -g turbo
   ```

### 2. Initialize Root Workspace
1. Run `pnpm dlx shadcn@latest init` **inside** the target repo directory (select the Next.js monorepo template).
2. In root `package.json`:
   - Set `"name"` to match the repo.
   - Pin `"packageManager": "pnpm@<installed-version>"` to match `pnpm -v` (prevents version-mismatch reinstall prompts).
3. Run `pnpm install`.

### 3. Add Additional Next.js Apps (`apps/<name>`)
1. Copy or scaffold `apps/<name>` from `apps/web`.
2. **Delete any copied `.next/` folder** (`rm -rf apps/<name>/.next`) so it does not inherit a live `.next/dev/lock` PID.
3. In `apps/<name>/package.json`:
   - Give `"name"` a unique workspace identifier.
   - Assign distinct ports to `"dev"` and `"start"` (e.g., `next dev --port 3001`, `next start --port 3001`) so `turbo dev` does not collide on `:3000`.
4. Run `pnpm install` from the repo root to register the app in `pnpm-lock.yaml`.
5. **Restart `turbo dev`** — Turbo snapshots the workspace graph at startup and won't mount newly added apps until restarted.

### 4. Add Internal Packages (`packages/<name>`)
1. Create `package.json` (`"name": "@workspace/<name>"`, `"type": "module"`, `"private": true`, `lint` / `format` / `typecheck` scripts), `tsconfig.json` (extending `@workspace/typescript-config/base.json`, no `compilerOptions.paths`), `eslint.config.js`, and `src/index.ts`.
2. Pick one export model:
   - **Compiled (`tsc` -> `dist/`):** Set `"outDir": "dist"` + `"rootDir": "src"`, add `"build": "tsc"` + `"dev": "tsc --watch --preserveWatchOutput"`, point `"exports"` at `./dist/index.d.ts` and `./dist/index.js`, and include `"dist/**"` in `turbo.json` `tasks.build.outputs`.
   - **JIT (raw `src/`):** Point `"exports"` at `./src/index.ts` and omit `build`/`dist`.
3. Add `"@workspace/<name>": "workspace:*"` to consuming app `package.json` files, add `"@workspace/<name>"` to `transpilePackages` in `next.config.ts`, and run `pnpm install`.
