# InfraIQ

IT Infrastructure Intelligence Platform — a full-stack NOC dashboard with Help Desk, Vulnerability Scanner, Asset Inventory, Incident Manager, and Network Tools.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/infraiq run dev` — run the frontend (port 19150, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080)
- Frontend: React + Vite (port 19150)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- UI: shadcn/ui, framer-motion, recharts, lucide-react
- Routing: wouter

## Where things live

- `lib/db/src/schema/` — DB schema: tickets, assets, incidents, network_scans
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `artifacts/infraiq/src/pages/` — all 6 page components
- `artifacts/infraiq/src/components/` — Layout, PageHeader, StatCard
- `artifacts/api-server/src/routes/` — tickets, assets, incidents, network_scans, dashboard, ai

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed React Query hooks + Zod schemas
- AI routes (vulnerability scanner, network tools) use deterministic realistic responses — no external AI API needed
- Dashboard derives alerts from live DB data (critical tickets, offline assets, active incidents)
- Dark theme defined entirely in `artifacts/infraiq/src/index.css` CSS vars (background: #070b14, primary: cyan)

## Product

- **NOC Dashboard**: Live system health bars, network traffic chart, service uptime, real-time alerts
- **Help Desk**: Full CRUD ticket management with priority/status/category filtering and SLA breach tracking
- **Vulnerability Scanner**: Enter any domain or IP for a realistic security assessment with risk gauge, CVE list, port scan, DNS/SSL/WHOIS info
- **Asset Inventory**: Card-based asset catalog with type icons, status badges, full CRUD
- **Incident Manager**: P1–P4 severity tracking with timeline, affected systems, root cause
- **Network Tools**: Terminal-style interface for ping, traceroute, DNS, WHOIS, port check, SSL check

## User preferences

_Populate as needed._

## Gotchas

- OpenAI AI integration requires paid Replit plan — AI routes use deterministic responses instead
- API server must be restarted (not just rebuilt) after route changes to pick up new routes
- Wouter's `<Link>` renders its own `<a>` tag — do NOT nest another `<a>` inside it

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
