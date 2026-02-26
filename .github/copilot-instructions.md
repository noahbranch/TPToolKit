# TPToolKit — Copilot Instructions

A self-hosted D&D 5e tabletop toolkit for local LAN play. The DM runs the stack on their machine; players connect from the same network.

## Architecture

**pnpm monorepo** with three packages:
- `apps/client` — React 18 + Vite SPA
- `apps/server` — Express 5 + Socket.IO API
- `packages/shared` — Zod schemas, TypeScript types, D&D constants (consumed as raw TS source, **no build step**)

`packages/shared` is imported as `@tptoolkit/shared` by both apps. It has `"main": "./src/index.ts"` — do not add a build step.

## Build & Dev Commands

```bash
# First-time setup
pnpm setup           # install + docker up + prisma generate

# Daily dev
pnpm dev             # concurrently: Vite :5173 + nodemon :3001
pnpm db:up           # start postgres container
pnpm db:migrate      # prisma migrate dev
pnpm db:seed         # seed SRD reference data from Open5e

# Quality
pnpm lint            # eslint across workspace
pnpm format          # prettier --write .
pnpm build           # shared → client → server
```

## Code Style

- **TypeScript strict** everywhere; no `any` without justification.
- Zod schemas live in `packages/shared/src/schemas.ts` and are the single source of truth — infer types from them with `z.infer<>` rather than duplicating types.
- React components use **named exports**, not default exports, except for page-level route components.
- Tailwind CSS for all styling; no inline `style=` props. Reference `apps/client/tailwind.config.ts` for theme tokens.

## Auth Pattern

JWT access (15 min) + refresh (7 day) tokens. Stateless — no server sessions.
- Server middleware: `requireAuth` → `requireDM` in `apps/server/src/middleware/auth.ts`.
- Client: Zustand `useAuthStore` (persisted to `localStorage` as `tptoolkit-auth`). Axios interceptors auto-refresh on 401 — see `apps/client/src/lib/api.ts`.
- Every authenticated request sends `Authorization: Bearer <accessToken>`.

## API Conventions

- All routes prefixed `/api/`. Vite dev proxy forwards to `:3001`.
- Error shape: `{ error: string }` or `{ error: ZodFlattenedError }` (from `result.error.flatten()`).
- Validate request bodies with shared Zod schemas using `Schema.safeParse(req.body)`.
- Auth-gated routes: pass `requireAuth` (and optionally `requireDM`) as middleware before the handler.

## Client State

- **Zustand v5**: `useAuthStore` (auth + tokens), `useWizardStore` (character creation wizard, 8 steps).
- **TanStack Query v5**: for Open5e API calls and server data fetching. Use long `staleTime` for reference/SRD data.
- Wizard state is in-memory only (no persistence); auth state persists via `localStorage`.

## Database

Prisma + PostgreSQL (Docker). Key models: `User`, `Character`, `Session`, `SessionPlayer`, `CombatEncounter`, `Combatant`. Reference tables (`Race`, `GameClass`, `Background`, `Weapon`, `Armor`, `Spell`) are seeded from Open5e SRD; homebrew rows have `isHomebrew: true`.

Always run `pnpm db:migrate` after changing `apps/server/prisma/schema.prisma`. Access Prisma client via the singleton in `apps/server/src/db.ts`.

## Integration Points

- **Open5e API**: `https://api.open5e.com` — v1 for classes/races/monsters/spells, v2 for backgrounds/weapons/armor/conditions. Client fetches are cached with TanStack Query.
- **Socket.IO**: real-time combat events; payload types defined in `packages/shared/src/types.ts` (e.g. `CombatHpUpdatePayload`, `CombatTurnChangedPayload`).

## Current Status

Phase 1 (character creation wizard + auth) is in progress. Phases 2–6 (character sheet, sessions, combat tracker, DM dashboard, homebrew, polish) are planned — see `ROADMAP.md`.
