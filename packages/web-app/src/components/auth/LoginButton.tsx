"use client";

import { signInWithGoogle } from "@/app/actions/auth";

/**
 * LoginButton Component
 * Client component that triggers Google OAuth sign-in flow
 * Uses next-auth's signIn function via Server Action
 */
export function LoginButton() {
  const handleClick = async () => {
    await signInWithGoogle();
  };

  return (
    <button
      type={"button"}
      onClick={handleClick}
      className="px-4 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors"
      aria-label="Sign in with Google"
    >
      Sign In
    </button>
  );
}
