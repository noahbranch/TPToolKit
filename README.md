# TPToolKit

A self-hosted D&D 5e companion web app for players and dungeon masters. Features character creation, interactive character sheets, and (coming soon) real-time combat tracking via WebSockets.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Express 5 + Socket.IO |
| Database | PostgreSQL 16 (Docker) |
| ORM | Prisma |
| Package manager | pnpm workspaces (monorepo) |

---

## Prerequisites

Make sure the following are installed on your system before you begin:

| Tool | Minimum version | Check |
|---|---|---|
| Node.js | 18+ | `node -v` |
| pnpm | 9+ | `pnpm -v` |
| Docker | 24+ | `docker -v` |
| Docker Compose | v2 (built-in) | `docker compose version` |

> **Arch Linux users:** Docker requires the legacy iptables backend. If `docker compose up` fails with iptables errors, run:
> ```bash
> sudo pacman -S iptables          # installs legacy iptables
> sudo reboot                      # required after a kernel upgrade
> ```

---

## First-Time Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/TPToolKit.git
cd TPToolKit
```

### 2. Create your environment file

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder JWT secrets with secure random strings:

```dotenv
JWT_SECRET="replace-with-a-long-random-string"
JWT_REFRESH_SECRET="replace-with-a-different-long-random-string"
```

You can generate secure values with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Leave all other values as-is for local development.

### 3. Create the server .env symlink

Prisma requires a `.env` file in its own package directory. Create a symlink pointing it at the root `.env`:

```bash
ln -s ../../.env apps/server/.env
```

### 4. Install dependencies

```bash
pnpm install
```

### 5. Start the database

```bash
pnpm db:up
```

This starts a PostgreSQL 16 container in the background. Data is persisted in a Docker named volume (`tptoolkit_postgres_data`) and survives container restarts.

### 6. Run database migrations

```bash
pnpm db:migrate
```

This applies all Prisma migrations and creates the database schema.

### 7. Start the dev servers

```bash
pnpm dev
```

Both servers start concurrently:

| Service | URL |
|---|---|
| Frontend (Vite) | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| API health check | http://localhost:3001/api/health |

---

## Daily Workflow

### Starting the app

```bash
# 1. Start the database (if not already running)
pnpm db:up

# 2. Start both dev servers
pnpm dev
```

### Stopping the app

**Stop the dev servers:** `Ctrl+C` in the terminal running `pnpm dev`.

**Stop the database container** (data is preserved):
```bash
pnpm db:down
```

**Stop the database AND delete all data** (full reset):
```bash
docker compose down -v
```

> ⚠️ The `-v` flag permanently deletes the `postgres_data` volume. Only use this if you want a clean slate.

---

## Useful Commands

| Command | Description |
|---|---|
| `pnpm dev` | Start client + server in watch mode |
| `pnpm build` | Production build for all packages |
| `pnpm db:up` | Start the PostgreSQL container |
| `pnpm db:down` | Stop the PostgreSQL container (keeps data) |
| `pnpm db:migrate` | Apply pending Prisma migrations |
| `pnpm db:studio` | Open Prisma Studio (visual DB browser) at http://localhost:5555 |
| `pnpm lint` | Run ESLint across the monorepo |
| `pnpm format` | Run Prettier across the monorepo |

---

## Project Structure

```
TPToolKit/
├── apps/
│   ├── client/          # React + Vite frontend
│   └── server/          # Express + Socket.IO backend
│       └── prisma/      # Database schema and migrations
├── packages/
│   └── shared/          # Shared TypeScript types, Zod schemas, D&D constants
├── docker-compose.yml   # PostgreSQL service definition
├── .env.example         # Environment variable template
└── package.json         # Workspace root with top-level scripts
```

---

## Environment Variables

All variables live in the root `.env` file.

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql://tptoolkit:tptoolkit@localhost:5432/tptoolkit` | PostgreSQL connection string |
| `JWT_SECRET` | *(change me)* | Secret for signing access tokens (15 min expiry) |
| `JWT_REFRESH_SECRET` | *(change me)* | Secret for signing refresh tokens (7 day expiry) |
| `CLIENT_URL` | `http://localhost:5173` | CORS allowed origin |
| `PORT` | `3001` | API server port |
| `NODE_ENV` | `development` | `development` or `production` |

---

## Data Persistence

PostgreSQL data is stored in a Docker named volume:

```
/var/lib/docker/volumes/tptoolkit_postgres_data/_data
```

This volume is **not** deleted by `docker compose down`. It is only removed when you explicitly run `docker compose down -v`.
