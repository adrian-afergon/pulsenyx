# Pulsenyx

Web platform to identify areas affected by mass tourism, provide environmental information, and generate improvement plans. Three independent services orchestrated with Docker Compose.

## Monorepo Structure

- `packages/web-app/` — Next.js 16 frontend with dashboard, Google authentication, and interactive map. Port 3000.
- `packages/analyzes/` — NestJS microservice that creates projects and runs environmental analysis via Python script. Port 3001.
- `packages/metrics-simulator/` — Express service that generates fake ecosystem metrics as CSV. Port 4000.

## Quick Start

```bash
# Local development
npm run dev               # starts all 3 services concurrently

# Infrastructure
docker compose up         # PostgreSQL (5432) + metrics-simulator (4000) + analyzes (3001)
```

## Service Communication

```
web-app ──POST /metrics──────────────────> metrics-simulator:4000  (responds CSV after 10s)
web-app ──POST /project──────────────────> analyzes:3001
web-app ──POST /project/:id/analysis────> analyzes:3001
```

Relevant environment variables: `METRICS_URL`, `ANALYZES_SERVICE_URL`.

## Cross-cutting Architectural Decisions

- **Hexagonal architecture** in `web-app` and `analyzes`: `domain/` → `application/` → `infrastructure/`
- **Either monad** for error handling in infrastructure/application — independent custom implementations in each package (`infrastructure/Either.ts` in web-app, `infrastructure/shared/Either.ts` in analyzes)
- **Critical difference between packages**: `Coordinates.create()` in web-app **throws an exception**, in analyzes **returns Either**
- **Vitest** for tests (not Jest)
- **Biome** for linting and formatting (not ESLint/Prettier)
- **tsx** for dev watch mode

## Documentation

| Need | Where to go |
|---|---|
| TypeScript style | `docs/code-style/typescript.md` |
| React style | `docs/code-style/react.md` |
| Naming conventions | `docs/code-style/naming-conventions.md` |
| Testing (unit + integration) | `docs/testing/` |
| Google OAuth setup | `docs/google-auth.md` |
| Team principles | `docs/xp/` |

## Packages — where to go by task

| Task | Package |
|---|---|
| Frontend, dashboard, map, auth, DB | `packages/web-app/` |
| Environmental analysis, projects | `packages/analyzes/` |
| Mock metrics generation | `packages/metrics-simulator/` |
