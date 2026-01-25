import Link from "next/link";
import { auth } from "@/auth";
import { LoginButton } from "@/components/auth/LoginButton";
import { UserDropdown } from "@/components/auth/UserDropdown";

/**
 * Header Component
 * Server component that checks session and conditionally renders:
 * - UserDropdown if user is authenticated
 * - LoginButton if user is not authenticated
 * Uses next-auth's auth() helper to check login state
 */
export async function Header() {
  const session = await auth();

  return (
    <header className="w-full bg-gradient-to-r from-slate-900 to-teal-900 shadow-lg">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between" style={{ margin: '0 auto' }}>
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold text-teal-500 hover:text-teal-400 transition-colors"
        >
          Pulsenyx
        </Link>

        {/* Auth Section */}
        <div className="flex items-center gap-4">
          {session ? <UserDropdown session={session} /> : <LoginButton />}
        </div>
      </nav>
    </header>
  );
}
