# TPToolKit — D&D 5e Companion App Roadmap

> A web-based D&D 5e companion for players and dungeon masters — built for both mobile and desktop,
> designed to be self-hosted on the DM's local machine with players connecting from their own devices.

---

## Table of Contents

1. [Project Vision](#1-project-vision)
2. [Tech Stack](#2-tech-stack)
3. [Architecture Overview](#3-architecture-overview)
4. [Local Setup Requirements](#4-local-setup-requirements)
5. [API Reference — Open5e](#5-api-reference--open5e)
6. [Development Phases](#6-development-phases)
   - [Phase 0 — Project Scaffolding](#phase-0--project-scaffolding)
   - [Phase 1 — Character Creation](#phase-1--character-creation)
   - [Phase 2 — Character Sheet](#phase-2--character-sheet)
   - [Phase 3 — Session & Combat](#phase-3--session--combat)
   - [Phase 4 — DM Dashboard](#phase-4--dm-dashboard)
   - [Phase 5 — Homebrew Content](#phase-5--homebrew-content)
   - [Phase 6 — Polish & Deployment](#phase-6--polish--deployment)
7. [Database Schema (Outline)](#7-database-schema-outline)
8. [Responsive Design Strategy](#8-responsive-design-strategy)
9. [Open Questions / Decisions](#9-open-questions--decisions)

---

## 1. Project Vision

| Role           | Primary Use Case                                                                 |
|----------------|---------------------------------------------------------------------------------|
| **DM**         | Host the app, manage sessions, run combat tracker, view all player characters   |
| **Player**     | Connect from phone/laptop, create characters, manage their sheet during a session |
| **Both**       | Reference SRD rules, spells, monsters, equipment via the Open5e API             |

### Core Features (MVP)

- [ ] Multi-step character creation wizard (race, class, background, ability scores, equipment)
- [ ] Interactive character sheet (stats, HP tracking, skills, spell slots, inventory)
- [ ] Real-time combat tracker (initiative order, HP, conditions, turn management)
- [ ] DM view: all connected players' HP/status visible at a glance
- [ ] Reference browser: spells, monsters, items (powered by Open5e API)
- [ ] Mobile-first responsive layout

---

## 2. Tech Stack

### Frontend

| Layer              | Choice                  | Reason                                                         |
|--------------------|-------------------------|----------------------------------------------------------------|
| Framework          | **React 18 + Vite**     | Fast HMR, small bundle, broad ecosystem                        |
| Routing            | **React Router v6**     | Client-side routing, nested layouts                            |
| State (global)     | **Zustand**             | Lightweight, no boilerplate, easy DevTools integration         |
| Styling            | **Tailwind CSS v3**     | Utility-first, excellent responsive utilities, dark mode       |
| Component Library  | **shadcn/ui**           | Accessible, Tailwind-native, no opinionated style lock-in      |
| Real-time          | **Socket.IO client**    | Matches server-side Socket.IO for combat sync                  |
| API calls          | **TanStack Query v5**   | Caching, pagination, and stale-while-revalidate for Open5e     |
| Forms              | **React Hook Form + Zod** | Typed validation, minimal re-renders during char creation    |

### Backend

| Layer              | Choice                  | Reason                                                         |
|--------------------|-------------------------|----------------------------------------------------------------|
| Runtime            | **Node.js 20 LTS**      | Same language as frontend, large ecosystem                     |
| Framework          | **Express.js**          | Minimal, well-understood, easy Socket.IO integration           |
| Real-time          | **Socket.IO**           | Rooms per session, broadcasting to all players in a game       |
| ORM                | **Prisma**              | Type-safe queries, easy migrations, supports multiple DBs      |
| Auth               | **JWT + bcrypt**        | Stateless tokens, simple player/DM identification              |
| Validation         | **Zod**                 | Shared schemas between frontend and backend                    |

### Database

| Choice             | Use Case                | Notes                                                          |
|--------------------|-------------------------|----------------------------------------------------------------|
| **PostgreSQL**     | Primary datastore       | Characters, sessions, users, homebrew; run via Docker          |
| **Redis** *(optional)* | Session/Socket cache | Useful later for scaling; can skip for MVP                     |

> **Why PostgreSQL over SQLite?**  
> Multiple players connecting simultaneously need concurrent write support. PostgreSQL handles
> this well and runs trivially in Docker. SQLite can work for a single-user setup but will hit
> locking issues under concurrent writes.

### Infrastructure / Tooling

| Tool               | Purpose                                                                         |
|--------------------|---------------------------------------------------------------------------------|
| **Docker + Docker Compose** | Run PostgreSQL (and optionally Redis) without a system install      |
| **pnpm workspaces** | Monorepo: `apps/client`, `apps/server`, `packages/shared` (types/schemas)     |
| **ESLint + Prettier** | Consistent code style                                                        |
| **Vitest**         | Unit tests (fast, Vite-native)                                                  |
| **Playwright**     | End-to-end tests (optional, later phase)                                        |

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        DM's Machine                         │
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  React App   │    │  Express +   │    │  PostgreSQL  │  │
│  │  (Vite dev   │◄──►│  Socket.IO   │◄──►│  (Docker)    │  │
│  │   or build)  │    │  Server      │    │              │  │
│  └──────────────┘    └──────┬───────┘    └──────────────┘  │
│                             │                               │
└─────────────────────────────┼───────────────────────────────┘
                              │ Local Network (Wi-Fi/LAN)
             ┌────────────────┼────────────────┐
             │                │                │
     ┌───────▼──────┐  ┌──────▼───────┐  ┌────▼─────────┐
     │  Player 1    │  │  Player 2    │  │  Player N    │
     │  (Phone)     │  │  (Laptop)    │  │  (Phone)     │
     │  Browser     │  │  Browser     │  │  Browser     │
     └──────────────┘  └──────────────┘  └──────────────┘
```

**Key flows:**
- The React frontend is served by the Express server (production) or Vite dev server (development).
- All players access the app via the DM's local IP address (e.g., `http://192.168.1.x:3000`).
- Socket.IO rooms are created per session — the DM creates a session, players join by a session code.
- Character data is persisted in PostgreSQL; combat state is held in Socket.IO room memory and synced.
- Open5e API calls are made **from the client** (or proxied through the server to avoid CORS issues).

---

## 4. Local Setup Requirements

### Prerequisites to Install

| Software                | Version        | Install                                                    |
|-------------------------|----------------|------------------------------------------------------------|
| **Node.js**             | 20 LTS+        | https://nodejs.org or `nvm install 20`                     |
| **pnpm**                | 9+             | `npm install -g pnpm`                                      |
| **Docker Desktop**      | Latest         | https://www.docker.com/products/docker-desktop/            |
| **Git**                 | Any            | Usually pre-installed on Linux/macOS                       |

> **Windows note:** Use WSL2 for a smoother Docker + Node experience.

### Running the App Locally

```bash
# 1. Clone the repo
git clone <repo-url> && cd TPToolKit

# 2. Start the database
docker compose up -d

# 3. Install dependencies
pnpm install

# 4. Run DB migrations
pnpm --filter server prisma migrate dev

# 5. Start the dev servers
pnpm dev      # starts both client (Vite) and server (nodemon) concurrently

# 6. Open in browser
# DM: http://localhost:3000
# Players on same network: http://<DM-local-IP>:3000
```

### Finding Your Local IP (for players to connect)

```bash
# Linux/macOS
ip addr show | grep 'inet ' | grep -v 127.0.0.1

# Windows
ipconfig | findstr IPv4
```

### docker-compose.yml (planned)

```yaml
services:
  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: tptoolkit
      POSTGRES_PASSWORD: tptoolkit
      POSTGRES_DB: tptoolkit
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

---

## 5. API Reference — Open5e

Base URL: `https://api.open5e.com`

| Resource        | Endpoint                      | Version | Use In App                                         |
|-----------------|-------------------------------|---------|-----------------------------------------------------|
| Classes         | `/v1/classes/`                | v1      | Character creation class picker                    |
| Races           | `/v1/races/`                  | v1      | Character creation race picker                     |
| Backgrounds     | `/v2/backgrounds/`            | v2      | Character creation background picker               |
| Feats           | `/v2/feats/`                  | v2      | Level-up feat selection                            |
| Spells          | `/v2/spells/`                 | v2      | Spellcaster spell selection, spell reference       |
| Spell Lists     | `/v1/spelllist/`              | v1      | Filter spells by class                             |
| Monsters        | `/v1/monsters/`               | v1      | DM encounter builder, stat blocks                  |
| Magic Items     | `/v1/magicitems/`             | v1      | Loot, inventory reference                          |
| Weapons         | `/v2/weapons/`                | v2      | Equipment selection during character creation      |
| Armor           | `/v2/armor/`                  | v2      | Equipment selection during character creation      |
| Conditions      | `/v2/conditions/`             | v2      | Combat condition tracker reference                 |
| Sections        | `/v1/sections/`               | v1      | Rules reference (actions, reactions, etc.)         |
| Search          | `/v1/search/?text=<term>`     | v1      | Global SRD reference search                       |

**Key query parameters:**
- `?limit=N` — page size (max varies; use `100` for bulk loads)
- `?search=<term>` — partial name match
- `?document__slug=5esrd` — filter to SRD-only content (free, safe for distribution)
- `?ordering=<field>` — sort results

**Caching strategy:**  
Open5e data changes rarely. Use TanStack Query with a long `staleTime` (e.g., 1 hour) and
`localStorage` persistence (`@tanstack/query-persist-client`) to avoid re-fetching on every
page load. This also makes the app usable with spotty internet.

---

## 6. Development Phases

### Phase 0 — Project Scaffolding

**Goal:** Working monorepo with client, server, and shared packages. DB running in Docker.

- [ ] Initialize pnpm workspace monorepo (`apps/client`, `apps/server`, `packages/shared`)
- [ ] Scaffold React + Vite app with Tailwind CSS and shadcn/ui
- [ ] Scaffold Express + Socket.IO server with TypeScript
- [ ] Set up `packages/shared` for shared Zod schemas and TypeScript types
- [ ] Configure `docker-compose.yml` for PostgreSQL
- [ ] Initialize Prisma with PostgreSQL provider
- [ ] Set up ESLint, Prettier, and `.editorconfig`
- [ ] Set up `pnpm dev` script to run both client and server concurrently
- [ ] Configure environment variables (`.env.example`)
- [ ] Initialize Git repository with a sensible `.gitignore`

**Deliverable:** `http://localhost:3000` loads a "Hello TPToolKit" React page, server is running, DB is connected.

---

### Phase 1 — Character Creation

**Goal:** Players can create and save a D&D 5e character via a guided wizard.

**Steps:**

1. **User / Session system**
   - [ ] User registration + login (username, password, optional display name)
   - [ ] JWT auth with refresh tokens
   - [ ] "Guest" mode option (no password, session-scoped)

2. **Character wizard UI** (multi-step form with React Hook Form + Zod)
   - [ ] Step 1: Basic info (name, alignment, level `1`)
   - [ ] Step 2: Race selection (fetched from `/v1/races/`, display traits)
   - [ ] Step 3: Class selection (fetched from `/v1/classes/`, display hit die, features)
   - [ ] Step 4: Background selection (fetched from `/v2/backgrounds/`, apply skill proficiencies)
   - [ ] Step 5: Ability score generation (standard array, point buy, or manual roll)
   - [ ] Step 6: Starting equipment (class/background defaults or manual pick from `/v2/weapons/`, `/v2/armor/`)
   - [ ] Step 7: Spells (if spellcaster class — fetch from `/v1/spelllist/` filtered by class)
   - [ ] Step 8: Review & Save

3. **Backend**
   - [ ] `POST /api/characters` — create character, save to DB
   - [ ] `GET /api/characters/:id` — fetch character
   - [ ] `GET /api/characters` — list user's characters

4. **Ability score calculation helpers** (shared package)
   - [ ] Modifier calculation: `Math.floor((score - 10) / 2)`
   - [ ] Proficiency bonus by level
   - [ ] Saving throw and skill bonus calculations

**Deliverable:** A user can sign up, go through the wizard, and save a character to the database.

---

### Phase 2 — Character Sheet

**Goal:** Full interactive character sheet accessible on mobile and desktop.

**Sections to build:**

- [ ] **Header bar** — Character name, class, level, race, background, XP
- [ ] **Ability scores panel** — Six scores + modifiers (edit in place)
- [ ] **Combat stats** — AC, Initiative, Speed, current/max HP, Hit Dice, Death saves
- [ ] **HP tracker** — Damage / Heal buttons, long rest / short rest buttons
- [ ] **Saving throws** — List with proficiency checkboxes
- [ ] **Skills panel** — All 18 skills, proficiency/expertise toggles, calculated bonuses
- [ ] **Attacks & Spellcasting** — Weapon attacks (to-hit + damage), spell attack bonus
- [ ] **Equipment / Inventory** — Item list, weight tracking, currency (gp/sp/cp/ep/pp)
- [ ] **Spell Slots** — Track usage per slot level; reset on long rest
- [ ] **Spells Known / Prepared** — Searchable list, link to Open5e spell detail modal
- [ ] **Features & Traits** — Class features, racial traits, background features
- [ ] **Notes** — Freeform text area for backstory, session notes
- [ ] **Conditions** — Apply/remove active conditions (reference `/v2/conditions/`)

**Backend:**
- [ ] `PUT /api/characters/:id` — update any field
- [ ] `PATCH /api/characters/:id/hp` — quick HP update (also emitted via Socket.IO to DM)
- [ ] `PUT /api/characters/:id/spellslots` — update spell slot usage

**Deliverable:** A fully usable character sheet that a player can manage during a session.

---

### Phase 3 — Session & Combat

**Goal:** DM creates a session, players join, and combat can be tracked in real time.

**Session Management:**
- [ ] DM creates a session → receives a 6-character join code
- [ ] Players enter join code → linked to session in DB
- [ ] Session state: `lobby | active | ended`
- [ ] DM can view all connected players and their characters

**Combat Tracker:**
- [ ] DM initiates combat, selects participants (players + monsters from Open5e)
- [ ] Initiative rolling: players roll on their device or DM inputs manually
- [ ] Initiative order displayed to all participants in real time (Socket.IO broadcast)
- [ ] Turn indicator with whose turn it is (synced to all devices)
- [ ] DM can adjust HP for any combatant (monster or player)
- [ ] Players can adjust their own HP from their character sheet view
- [ ] Condition tracking per combatant (e.g., Poisoned, Stunned)
- [ ] Concentration tracking for spellcasters
- [ ] Legendary actions counter (for monsters)
- [ ] Round counter
- [ ] End combat → return to session lobby state

**Socket.IO Events (planned):**

| Event                     | Direction          | Payload                                      |
|---------------------------|--------------------|----------------------------------------------|
| `session:join`            | Client → Server    | `{ sessionCode, characterId }`               |
| `session:playerJoined`    | Server → DM        | `{ player, character }`                      |
| `combat:start`            | DM → Server        | `{ combatants: [...] }`                      |
| `combat:initiativeOrder`  | Server → All       | `{ order: [...] }`                           |
| `combat:nextTurn`         | DM → Server        | —                                            |
| `combat:turnChanged`      | Server → All       | `{ currentTurn: combatantId }`               |
| `combat:hpUpdate`         | Client → Server    | `{ combatantId, newHp }`                     |
| `combat:hpBroadcast`      | Server → All       | `{ combatantId, newHp, delta }`              |
| `combat:conditionUpdate`  | DM → Server        | `{ combatantId, conditions: [...] }`         |
| `combat:end`              | DM → Server        | —                                            |

**Deliverable:** DM and players can run a full combat encounter with live HP/turn sync.

---

### Phase 4 — DM Dashboard

**Goal:** A dedicated DM view with tools needed to run a session.

- [ ] **Session overview** — All players, their HP bars, conditions, at a glance
- [ ] **Monster stat block viewer** — Search `/v1/monsters/`, pin monsters to session
- [ ] **Encounter builder** — Add/remove monsters to an encounter, roll initiative for all
- [ ] **Loot generator** — Roll random loot (magic items from `/v1/magicitems/`)
- [ ] **NPC quick notes** — Simple notepad per session for NPCs
- [ ] **Rules reference panel** — Search the SRD via `/v1/search/` without leaving the session

**Deliverable:** DM has everything needed in one screen layout during a session.

---

### Phase 5 — Homebrew Content

**Goal:** DM can create custom content stored in the local database, usable alongside SRD content.

- [ ] **Homebrew spells** — Create, edit, delete custom spells; appear alongside Open5e spells
- [ ] **Homebrew monsters** — Custom stat blocks usable in the encounter builder
- [ ] **Homebrew items** — Custom magic items and equipment
- [ ] **Homebrew races/subclasses** *(stretch goal)*
- [ ] **Import/Export** — JSON export of homebrew content for sharing
- [ ] DM-only access for creating/managing homebrew
- [ ] Homebrew content visually flagged in all pickers/lists

**Database additions:** `homebrew_spells`, `homebrew_monsters`, `homebrew_items` tables.

**Deliverable:** DM can run sessions with a mix of SRD and custom content.

---

### Phase 6 — Polish & Deployment

**Goal:** App is stable, looks great, and is easy for non-technical players to access.

- [ ] Dark mode (Tailwind `dark:` variant) — default dark, toggle to light
- [ ] D&D-themed UI styling (fonts, color palette, subtle texture backgrounds)
- [ ] Loading skeletons for Open5e API fetches
- [ ] Offline fallback: warn when Open5e is unreachable; serve cached data
- [ ] Mobile UX pass: bottom nav bar, swipeable tabs on character sheet
- [ ] Print-friendly character sheet (CSS `@media print`)
- [ ] Level-up flow: guide player through leveling up their character
- [ ] Dice roller widget (3D roll animation optional — `@3d-dice/dice-box`)
- [ ] Session history log (combat events, HP changes, notes saved per session)
- [ ] QR code on DM screen for players to scan and join instantly
- [ ] README with setup instructions for non-technical DMs

---

## 7. Database Schema (Outline)

```
users
  id, username, password_hash, display_name, role (player|dm), created_at

characters
  id, user_id (FK), name, level, xp
  race, class, subclass, background
  str, dex, con, int, wis, cha
  max_hp, current_hp, temp_hp
  ac, speed, hit_dice_remaining
  spell_slots_used (JSON), proficiency_bonus
  equipment (JSON), currency (JSON)
  spells_known (JSON), features (JSON)
  notes, created_at, updated_at

sessions
  id, code (unique 6-char), dm_user_id (FK), name, state, created_at, ended_at

session_players
  session_id (FK), user_id (FK), character_id (FK), joined_at

combat_encounters
  id, session_id (FK), round, state, created_at

combatants
  id, encounter_id (FK), name, type (player|monster|npc)
  character_id (FK, nullable), monster_slug (nullable, Open5e ref)
  initiative, current_hp, max_hp, ac, conditions (JSON), is_active

homebrew_spells
  id, dm_user_id (FK), name, level, school, casting_time, range,
  components, duration, description, created_at

homebrew_monsters
  id, dm_user_id (FK), name, cr, type, size, stat_block (JSON), created_at

homebrew_items
  id, dm_user_id (FK), name, item_type, rarity, description, created_at
```

---

## 8. Responsive Design Strategy

**Breakpoints (Tailwind defaults):**
- `sm` (640px) — small phones in landscape
- `md` (768px) — tablets / small laptops
- `lg` (1024px) — standard laptop/desktop

**Mobile-first principles:**
- Default styles = phone layout; use `md:` and `lg:` to extend for larger screens
- Character sheet uses a **single-column tab layout** on mobile, **multi-column grid** on desktop
- Combat tracker uses a **full-screen initiative list** on mobile, **split-panel** on desktop (combatants left, details right)
- Navigation: **bottom tab bar** on mobile (`fixed bottom-0`), **left sidebar** on desktop
- Modals use `bottom-sheet` pattern on mobile (slides up from bottom), centered dialog on desktop

**Touch considerations:**
- All interactive targets ≥ 44×44px (WCAG 2.5.5)
- HP buttons are large and thumb-reachable
- Drag-to-reorder initiative uses touch-friendly drag library (`dnd-kit`)

---

## 9. Open Questions / Decisions

| Question                                                              | Options                                      | Recommendation                              |
|-----------------------------------------------------------------------|----------------------------------------------|---------------------------------------------|
| Should the app work offline (no internet)?                            | PWA + service worker vs. online-only         | Cache Open5e responses; mark as PWA later   |
| How should character leveling work? (manual vs. guided)               | Manual stat editing vs. guided level-up flow | Guided wizard first, manual editing as fallback |
| Should players be able to have multiple characters per account?       | Yes / No / DM-controlled                     | Yes — players pick which char to bring to a session |
| Should combat log be persistent (saved to DB)?                        | In-memory only vs. persisted                 | Persist for session history (Phase 6)       |
| Should the DM be able to see player notes/backstory?                  | Yes / No / Permission toggle                 | Player-controlled visibility               |
| Support for D&D Beyond character import (JSON)?                       | Yes / No                                     | Phase 5 stretch goal                        |
| Support for multiple DMs / campaigns?                                 | Single DM setup vs. multi-campaign           | Single DM for now; campaigns in Phase 5+   |

---

*Last updated: February 2026 — TPToolKit v0.1 Roadmap*
