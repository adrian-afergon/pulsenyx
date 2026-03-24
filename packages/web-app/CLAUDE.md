# @pulsenyx/web-app

Next.js 16 frontend with React 19. Dashboard for managing places on a map, viewing environmental metrics, and running analysis. Port 3000. Requires PostgreSQL and optionally the other two services.

## Hexagonal Architecture inside Next.js App Router

```
src/
  domain/         → entities (Place, Coordinates), value objects, ports, domain errors
  application/    → use cases: CreatePlaceUseCase, GetPlaceByIdUseCase, GetPlaceMetricsUseCase
  infrastructure/ → adapters: PrismaPlaceAdapter, HttpMetricsAdapter, HttpAnalyzesService
                  → Either monad: infrastructure/Either.ts
                  → SWR hooks: infrastructure/swr/
                  → serialization, validation
  app/            → Next.js App Router: pages, server actions, API routes
  components/     → React components (dashboard/, auth/, ui/)
```

## Key Patterns

- **Two error strategies** depending on layer:
  - Domain objects **throw exceptions** (Place, Coordinates)
  - Infrastructure/application uses **Either monad** (`infrastructure/Either.ts`)
- **Server Actions as the bridge** (`app/actions/*.ts`): instantiate adapters directly (no DI), call use cases, serialize `Either` → `SerializedResult`
- **SerializedResult** (`infrastructure/serialization.ts`): `{success, data?, error?}` — required because Either is not serializable by Next.js
- **SWR hooks call Server Actions**, not REST endpoints. See `infrastructure/swr/usePlaces.ts`, `infrastructure/swr/useProjectAnalysis.ts`
- **Zod v4** for input validation in server actions (`infrastructure/validation/place-schema.ts`)
- Path alias: `@/*` → `./src/*`

## Data Flow — Creating a Place

1. Client form → Server Action `createPlace()` (validates with Zod)
2. `CreatePlaceUseCase`: saves place (OBTAINING_METRICS status) → fetches metrics from simulator → creates project in analyzes → updates place (ACTIVE or PROJECT_CREATION_FAILED)
3. Server Action serializes Either → SerializedResult → SWR hook receives the result

## PlaceStatus (state machine)

```
OBTAINING_METRICS → ACTIVE
                  → PROJECT_CREATION_FAILED
ACTIVE ↔ INACTIVE
ACTIVE → WARNING
```

## Database

- Prisma 7 with `@prisma/adapter-pg` (pg Pool adapter, not the default Prisma engine)
- Client generated in `generated/prisma/` — import from `../../generated/prisma/client`, not `@prisma/client`
- Schema: User, Account, Session, VerificationToken (NextAuth) + Place
- `prisma.config.ts` at the package root configures schema and migrations paths
- Migrations in `prisma/migrations/`

## Auth

- NextAuth v5 (beta) with PrismaAdapter, Google OAuth only
- See `docs/google-auth.md` for setup
- Every server action verifies the session with `auth()`

## UI

- Tailwind v4 + CSS Modules (`.module.css` files co-located with components)
- Leaflet + react-leaflet for maps (LocationPicker, MapView)
- SWR config: `revalidateOnFocus=false`, `revalidateOnReconnect=false`, `dedupingInterval=60s`

## Commands

```bash
npm run dev              # next dev
npm run test             # vitest run
npm run test:ui          # vitest with UI
npm run prisma:migrate   # run migrations
npx prisma db seed       # seed the database
```

## Environment Variables

```
DATABASE_URL              # PostgreSQL connection string
AUTH_SECRET               # NextAuth secret
AUTH_GOOGLE_ID            # Google OAuth client ID
AUTH_GOOGLE_SECRET        # Google OAuth client secret
METRICS_URL               # metrics-simulator URL (default: http://localhost:4000)
ANALYZES_SERVICE_URL      # analyzes service URL (default: http://localhost:3001)
```

## Gotchas

- `Coordinates.create()` in this package **throws an exception** (unlike `analyzes`, where it returns Either)
- There are two identical `prisma.config.ts` files: one at the package root and one inside `prisma/` — this is redundancy, not an error
- The Prisma client is not in `node_modules`, it is in `generated/prisma/` (in `.gitignore`, requires `npm run build` or a migration to be generated)
