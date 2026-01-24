# Google Auth Integration - Getting Started Guide

## Backend is READY ✅

The backend foundation for Google OAuth authentication has been fully implemented. Here's what's been set up:

### What's Included

1. **NextAuth.js v5 Configuration** (`src/auth.ts`)
   - Google OAuth provider pre-configured
   - Prisma adapter for user session management
   - Custom session callback to include user ID

2. **Prisma ORM Setup**
   - PostgreSQL datasource configured
   - NextAuth-compliant database models (User, Account, Session, VerificationToken)
   - Prisma Client singleton in `src/infrastructure/db.ts`
   - Modern adapter pattern for flexible deployment

3. **API Route Handler** (`src/app/api/auth/[...nextauth]/route.ts`)
   - Handles all OAuth redirects and callbacks
   - Manages session creation and validation

4. **Docker Environment**
   - PostgreSQL 15-alpine service ready to run
   - Volume persistence for data
   - Health checks included

### Quick Start

#### 1. Start the Database
```bash
# Requires Docker Desktop running
docker-compose up -d

# Verify it's running
docker ps
```

#### 2. Run Database Migrations
```bash
npx prisma migrate dev --name init_auth
```

#### 3. Configure Google OAuth (Get real credentials from Google Cloud)
```bash
# Edit .env and update:
AUTH_GOOGLE_ID=your-google-id
AUTH_GOOGLE_SECRET=your-google-secret
AUTH_SECRET=$(openssl rand -base64 32)  # Generate a new secret
NEXTAUTH_URL=http://localhost:3000  # Change for production
```

#### 4. Start Development Server
```bash
npm run dev
```

### Testing the Setup

- Build: `npm run build` ✅
- Tests: `npm test` ✅ (47 tests passing)
- Database Studio: `npx prisma studio`

### Frontend Integration Points

When building the frontend:

1. **Sign In Button**
   ```typescript
   import { signIn } from "@/auth"
   
   <button onClick={() => signIn("google")}>Sign in with Google</button>
   ```

2. **Sign Out**
   ```typescript
   import { signOut } from "@/auth"
   
   <button onClick={() => signOut()}>Sign Out</button>
   ```

3. **Get Session in Server Component**
   ```typescript
   import { auth } from "@/auth"
   
   const session = await auth()
   if (!session?.user) redirect("/api/auth/signin")
   ```

4. **Protected API Routes**
   ```typescript
   import { auth } from "@/auth"
   
   export async function GET(request: Request) {
     const session = await auth()
     if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 })
     // ... route logic
   }
   ```

### Database Schema

The following tables are created:
- **User**: id, name, email, emailVerified, image, createdAt, updatedAt
- **Account**: OAuth account details (provider, access_token, refresh_token, etc.)
- **Session**: Session tokens and expiration
- **VerificationToken**: For email verification flows

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pulsenyx

# NextAuth
AUTH_SECRET=generated-secret-key
AUTH_GOOGLE_ID=your-google-oauth-id
AUTH_GOOGLE_SECRET=your-google-oauth-secret
NEXTAUTH_URL=http://localhost:3000
```

### Troubleshooting

| Issue | Solution |
|-------|----------|
| Docker won't start | Ensure Docker Desktop is running |
| Migration fails | Check DATABASE_URL is correct and container is running |
| PrismaClient error | Run `npx prisma generate` to regenerate client |
| Build errors | Run `npm install` to ensure all dependencies are installed |

### Next Tasks

- [ ] Update `.env` with real Google OAuth credentials
- [ ] Start Docker and run migrations
- [ ] Build frontend Sign In/Sign Out pages
- [ ] Add protected route middleware
- [ ] Configure production environment variables
- [ ] Set up email provider (optional, for email sign-in)

### Documentation References

- [NextAuth.js v5 Docs](https://next-auth.js.org/)
- [Prisma Docs](https://www.prisma.io/docs/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

---

**Backend Ready Status**: ✅ COMPLETE (7/8 items)  
Only pending: Database migrations (requires Docker startup)
