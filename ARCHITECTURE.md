# TPToolKit — Architecture Overview

## How the pieces fit together

```
Your PC
├── Docker
│   └── postgres container  ←  database (port 5432)
├── Node.js (Express server) ←  API + Socket.IO (port 3001)
└── Vite dev server          ←  React frontend (port 5173)
```

All three run locally on your machine. Players on the same Wi-Fi network
connect to your PC's IP at port 5173 — that's it, no cloud involved.

---

## PostgreSQL in Docker

**Yes — it runs entirely on your PC.**

Docker is just a lightweight container (think: an isolated mini-VM) that runs
PostgreSQL without you having to install it as a system service. The data is
persisted in a Docker *volume*, which is a folder managed by Docker on your disk:

```
/var/lib/docker/volumes/tptoolkit_postgres_data/_data
```

That folder survives container restarts and `docker compose down`. Your data
is only lost if you explicitly run `docker compose down -v` (the `-v` flag
removes volumes — don't do that unless you want to wipe the DB).

### Daily workflow

| Action | Command |
|--------|---------|
| Start the DB | `docker compose up -d` |
| Stop the DB | `docker compose down` |
| Wipe the DB completely | `docker compose down -v` ⚠️ |

---

## How the server talks to the DB

```
Express server
    ↓  (TypeScript)
  Prisma ORM          ←  you write type-safe queries, never raw SQL
    ↓  (SQL over TCP)
  PostgreSQL (Docker, port 5432)
```

Prisma is the only layer that touches the database directly. It reads
`DATABASE_URL` from your `.env` file to know where to connect.

When you change the database schema (in `apps/server/prisma/schema.prisma`),
you run:
```bash
pnpm db:migrate
```
Prisma generates a SQL migration file, applies it to the DB, and regenerates
the TypeScript client — all in one step.

---

## Request flow (example: player loads their character sheet)

```
Player's phone browser
  → GET /api/characters/123
  → Express route handler
  → prisma.character.findUnique({ where: { id: '123' } })
  → PostgreSQL returns row
  → Express sends JSON back
  → React renders the character sheet
```

## Real-time flow (example: DM updates a monster's HP in combat)

```
DM's browser
  → emits socket event  "combat:hpUpdate"
  → Socket.IO server receives it
  → broadcasts "combat:hpBroadcast" to everyone in the session room
  → all players' browsers update HP instantly (no page refresh)
```

---

## Recommended DB tools

### Option 1 — VS Code extension (easiest, stays inside VS Code)
**Database Client** by Weijan Chen (`cweijan.vscode-database-client2`)
- Connect with: host `localhost`, port `5432`, user/pass/db all `tptoolkit`
- Browse tables, run SQL queries, edit rows — all inside VS Code

### Option 2 — pgAdmin (full-featured GUI app)
```bash
sudo pacman -S pgadmin4
```
The standard PostgreSQL GUI. More powerful but heavier than a VS Code extension.

### Option 3 — Prisma Studio (already installed, zero config)
```bash
pnpm db:studio
```
Opens a browser UI at `http://localhost:5555` — lets you browse and edit
every table. Limited to your Prisma schema but requires no setup at all.

> **Recommendation:** Start with Prisma Studio for day-to-day use (it's already
> there), and add the VS Code Database Client extension if you want to write
> raw SQL queries.
