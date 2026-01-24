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
    <header className="w-full border-b border-gray-200 bg-white">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold text-teal-600">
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
