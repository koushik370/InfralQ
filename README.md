# InfraIQ — IT Infrastructure Intelligence Platform

A full-stack NOC dashboard with Help Desk, Vulnerability Scanner, Asset Inventory, Incident Manager, and Network Tools. Built with React + Vite (frontend) and Express (backend), backed by PostgreSQL.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | v20 or v22 (LTS) | https://nodejs.org |
| pnpm | v9+ | `npm install -g pnpm` |
| PostgreSQL | v14+ | https://www.postgresql.org/download/ |

> **Tip:** Use [nvm](https://github.com/nvm-sh/nvm) to manage Node versions. Run `nvm use 22` after installing.

---

## Installation

```bash
# 1. Clone / extract the project
cd infraiq   # or wherever you extracted the ZIP

# 2. Install all dependencies
pnpm install
```

---

## Environment Setup

```bash
# Copy the example env file
cp .env.example .env
```

Edit `.env` and fill in your values:

```dotenv
# Your local PostgreSQL connection string
DATABASE_URL=postgresql://postgres:password@localhost:5432/infraiq

# Any random secret string (used for sessions)
SESSION_SECRET=some-random-secret-string
```

### Creating the PostgreSQL database

```bash
# Connect to postgres and create the database
psql -U postgres -c "CREATE DATABASE infraiq;"

# Push the schema (creates all tables)
pnpm --filter @workspace/db run push
```

---

## Running the Project

The project has two services that must run simultaneously. Open **two terminal windows**:

### Terminal 1 — API Server (port 5000)
```bash
pnpm --filter @workspace/api-server run dev
```

### Terminal 2 — Frontend (port 5173)
```bash
pnpm --filter @workspace/infraiq run dev
```

Then open **http://localhost:5173** in your browser.

> The frontend Vite dev server proxies `/api` requests to the API server automatically.

---

## Build Commands

```bash
# Type-check everything
pnpm run typecheck

# Build the API server (outputs to artifacts/api-server/dist/)
pnpm --filter @workspace/api-server run build

# Build the frontend (outputs to artifacts/infraiq/dist/)
pnpm --filter @workspace/infraiq run build

# Regenerate API client hooks from OpenAPI spec (after changing lib/api-spec/openapi.yaml)
pnpm --filter @workspace/api-spec run codegen
```

---

## Project Structure

```
infraiq/
├── artifacts/
│   ├── api-server/          # Express API server
│   │   └── src/
│   │       ├── routes/      # tickets, assets, incidents, network_scans, dashboard, ai
│   │       └── lib/         # logger, db helpers
│   └── infraiq/             # React + Vite frontend
│       └── src/
│           ├── pages/       # Dashboard, HelpDesk, Scanner, Assets, Incidents, NetworkTools
│           └── components/  # Layout, PageHeader, StatCard
├── lib/
│   ├── db/                  # Drizzle ORM schema + migrations
│   ├── api-spec/            # OpenAPI spec (source of truth)
│   └── api-client-react/    # Generated React Query hooks + Zod schemas
└── .env                     # Your local environment variables
```

---

## Features

| Feature | Description |
|---------|-------------|
| **NOC Dashboard** | Live system health, network traffic charts, uptime graph, real-time alerts |
| **Help Desk** | Full ticket CRUD with priority, category, SLA breach tracking |
| **Vulnerability Scanner** | Enter any domain or IP for a security assessment with risk gauge, port scan, CVE list, DNS/SSL/WHOIS |
| **Asset Inventory** | Hardware/cloud asset catalog with status tracking |
| **Incident Manager** | P1–P4 severity incident tracking with timeline and root cause |
| **Network Tools** | Terminal-style ping, traceroute, DNS, WHOIS, port check, SSL check |

---

## Vite Proxy Configuration for Local Development

When running locally, the frontend needs to proxy API requests to the backend. Add this to `artifacts/infraiq/vite.config.ts` if it's not already configured:

```ts
server: {
  proxy: {
    '/api': 'http://localhost:5000'
  }
}
```

---

## Troubleshooting

### `DATABASE_URL` not found / connection refused
- Make sure PostgreSQL is running: `pg_ctl status` or `brew services list | grep postgresql`
- Verify your `DATABASE_URL` in `.env` matches your local Postgres credentials
- Test with: `psql "$DATABASE_URL" -c "SELECT 1"`

### Port already in use
- API server default: 5000. Frontend default: 5173.
- Change the port by setting `PORT=XXXX` before running the dev command.

### Tables don't exist / missing columns
```bash
pnpm --filter @workspace/db run push
```

### pnpm not found
```bash
npm install -g pnpm
```

### TypeScript errors
```bash
pnpm run typecheck
```

### `Cannot find module '@workspace/api-client-react'`
The codegen output may be missing. Run:
```bash
pnpm --filter @workspace/api-spec run codegen
pnpm run typecheck:libs
```

### Blank page in browser
- Make sure **both** the API server and the frontend dev server are running.
- Check the browser console for errors.
- Check that the Vite proxy points to the correct API server port.
