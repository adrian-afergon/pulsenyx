# Backend Implementation Plan - Google Auth Integration

## Summary
Configure NextAuth.js (v5) with Google Provider and Prisma Adapter, using a Dockerized PostgreSQL database for persistence.

## Checklist
- [x] **Docker Setup**: Create `docker-compose.yml` with `postgres:15-alpine` service, volume persistence, and environment variables. | Context: Needed for local database development | AC: Service runs on port 5432 with health checks
- [x] **Dependencies**: Install `next-auth@beta`, `@auth/prisma-adapter`, `prisma`, `@prisma/client`. | Context: Core packages for auth and database ORM | AC: All packages installed and no build errors
- [x] **Database Config**: Update `.env` with `DATABASE_URL` and run `npx prisma init` if not already present. | Context: Configuration for database connection and auth secrets | AC: .env file has all required variables
- [x] **Schema Design**: Add `User`, `Account`, `Session`, `VerificationToken` models to `prisma/schema.prisma` matching NextAuth requirements. | Context: Required by NextAuth for session and account management | AC: Schema validates without errors
- [ ] **Migrations**: Run `npx prisma migrate dev --name init_auth` to create tables. | Context: Apply schema to database | AC: Migration succeeds when Docker is running
- [x] **Prisma Client**: Implement global PrismaClient singleton in `src/infrastructure/db.ts` to prevent hot-reload connection exhaustion. | Context: Standard pattern for Next.js | AC: Client initializes with adapter and DatabaseURL
- [x] **Auth Config**: Create `src/auth.ts` exporting `NextAuth` config with `PrismaAdapter` and `GoogleProvider`. | Context: Central auth configuration | AC: Exports auth, handlers, signIn, signOut
- [x] **API Route**: Create `src/app/api/auth/[...nextauth]/route.ts` using the new NextAuth v5 handlers. | Context: Handles OAuth callbacks and session management | AC: Route exports GET and POST handlers

## Technical Details
- **Docker**: Expose port 5432. Use `.env` for `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`.
- **NextAuth**: Use `auth`, `handlers`, `signIn`, `signOut` exports from `src/auth.ts`.
- **Env Vars**: Ensure `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` are set.

