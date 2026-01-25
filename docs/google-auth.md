# Google OAuth Authentication Integration

## Overview

Pulsenyx uses **Next.js with next-auth** for secure Google OAuth 2.0 authentication. This document covers the setup, implementation, and deployment of the authentication system.

## Architecture

### Components

- **`src/auth.ts`**: Core NextAuth configuration with Google provider
- **`src/components/Header.tsx`**: Server component that checks session and renders auth UI
- **`src/components/auth/LoginButton.tsx`**: Client component triggering Google sign-in
- **`src/components/auth/UserDropdown.tsx`**: Client component with user menu and sign-out
- **Database**: Prisma with PostgreSQL for session/user storage (via `@auth/prisma-adapter`)

### Authentication Flow

```
User clicks "Sign In" → LoginButton triggers signIn('google') 
  → Redirects to Google OAuth consent screen
  → User authorizes → Redirected back to application
  → Session created and stored in database
  → Header checks session and renders UserDropdown
```

## Setup Instructions

### 1. Google Cloud Console Configuration

#### Create OAuth 2.0 Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable the Google+ API:
   - Navigate to **APIs & Services** → **Library**
   - Search for "Google+ API"
   - Click **Enable**
4. Create OAuth 2.0 credentials:
   - Go to **APIs & Services** → **Credentials**
   - Click **Create Credentials** → **OAuth 2.0 Client ID**
   - Choose **Web application**
   - Add Authorized redirect URIs:
     - Development: `http://localhost:3000/api/auth/callback/google`
     - Production: `https://yourdomain.com/api/auth/callback/google`
   - Copy **Client ID** and **Client Secret**

### 2. Environment Configuration

Create `.env.local` with:

```env
AUTH_GOOGLE_ID=your_client_id.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=your_client_secret
AUTH_SECRET=generate_with_openssl_rand_hex_32
```

Generate a secure `AUTH_SECRET`:
```bash
openssl rand -hex 32
```

### 3. Database Setup

Ensure PostgreSQL is running and configured in `.env.local`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/pulsenyx
```

Run migrations:
```bash
npx prisma migrate dev
```

### 4. Docker Startup (Development)

```bash
# Start PostgreSQL container
docker-compose up -d

# Install dependencies
npm install

# Run migrations
npx prisma migrate dev

# Start development server
npm run dev
```

Visit `http://localhost:3000` and click "Sign In" to test OAuth flow.

## Frontend Components

### Header Component

**Location**: `src/components/Header.tsx`

Server component that:
- Calls `auth()` from next-auth to check session (SSR safe)
- Renders `UserDropdown` if authenticated
- Renders `LoginButton` if not authenticated
- No client-side hydration mismatch

```tsx
import { Header } from "@/components/Header";

// In layout.tsx
<Header />
```

### LoginButton Component

**Location**: `src/components/auth/LoginButton.tsx`

Client component that:
- Triggers `signIn('google')` on click
- Redirects to Google OAuth consent screen
- Redirects back to home after successful authentication

```tsx
import { LoginButton } from "@/components/auth/LoginButton";

// Renders sign-in button if not authenticated
<LoginButton />
```

### UserDropdown Component

**Location**: `src/components/auth/UserDropdown.tsx`

Client component that:
- Displays user avatar (image or initials)
- Shows dropdown menu with user info
- Provides sign-out functionality
- Manages dropdown visibility with `useState`
- Uses Tailwind CSS for styling

```tsx
import { UserDropdown } from "@/components/auth/UserDropdown";
import { auth } from "@/auth";

// In Server Component
const session = await auth();
if (session) {
  <UserDropdown session={session} />;
}
```

## API Routes

NextAuth automatically creates API routes at `/api/auth/*`:

- `GET /api/auth/signin` - Sign in page
- `POST /api/auth/callback/google` - OAuth callback
- `GET /api/auth/session` - Get current session
- `POST /api/auth/signout` - Sign out

## Session Data

The session object contains:

```tsx
{
  user: {
    id: string,           // User ID from database
    name: string,         // Name from Google account
    email: string,        // Email from Google account
    image: string,        // Avatar from Google account
  },
  expires: string,        // Session expiration timestamp
}
```

## Styling

All components use **Tailwind CSS** utility classes:

- **Header**: Flexbox layout with border and background
- **UserDropdown**: Absolute positioned menu with ring shadow
- **LoginButton**: Blue button with hover effects and transitions
- **Responsive**: Mobile-friendly padding and spacing

## Security Considerations

1. **HTTPS Only**: OAuth redirects require HTTPS in production
2. **CSRF Protection**: next-auth includes built-in CSRF token handling
3. **Session Storage**: Sessions stored in PostgreSQL database
4. **Secure Cookies**: HttpOnly, Secure, SameSite cookies
5. **Environment Variables**: Keep `AUTH_SECRET` secure and never commit to version control

## Testing

To test the authentication flow:

1. Start the application: `npm run dev`
2. Visit `http://localhost:3000`
3. Click "Sign In" button
4. Authorize with Google
5. Verify user avatar appears in header
6. Click avatar to open dropdown
7. Click "Sign Out" to test logout

## Troubleshooting

### "Invalid OAuth Redirect URI"
- Ensure redirect URI in Google Cloud Console matches exactly:
  - Development: `http://localhost:3000/api/auth/callback/google`
  - Check for trailing slashes and protocol (http vs https)

### "Session not persisting"
- Verify PostgreSQL is running: `docker-compose ps`
- Check `DATABASE_URL` in `.env.local`
- Run migrations: `npx prisma migrate dev`

### "Avatar not showing"
- Check browser console for image loading errors
- Verify `session.user.image` is present in session data
- Component falls back to user initials if image fails

### "Dropdown not closing"
- Check that outside click handler is working
- Verify z-index values are correct
- Check for console errors

## Production Deployment

1. Deploy to hosting (Vercel, Railway, etc.)
2. Set environment variables in production:
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`
   - `AUTH_SECRET`
   - `DATABASE_URL`
3. Update Google Cloud Console with production redirect URI
4. Ensure PostgreSQL database is available in production
5. Run migrations: `npx prisma migrate deploy`

## References

- [Next-auth Documentation](https://next-auth.js.org/)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Prisma Adapter](https://authjs.dev/reference/adapter/prisma)
- [Tailwind CSS](https://tailwindcss.com/)
