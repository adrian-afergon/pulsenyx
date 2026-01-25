"use client";

import Link from "next/link";
import type { Session } from "next-auth";
import { useState } from "react";
import { signOutUser } from "@/app/actions/signout";

interface UserDropdownProps {
  session: Session;
}

/**
 * UserDropdown Component
 * Client component that renders user avatar and dropdown menu
 * Displays user info, dashboard link, and sign-out functionality via Server Action
 * Uses Tailwind CSS for styling with absolute positioning for menu
 */
export function UserDropdown({ session }: UserDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = async () => {
    await signOutUser();
  };

  // Get user initials from email for fallback avatar
  const getInitials = () => {
    if (session.user?.name) {
      return session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
    }
    if (session.user?.email) {
      return session.user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className="relative">
      {/* Avatar Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors overflow-hidden"
        aria-label="User menu"
        aria-expanded={isOpen}
      >
        {session.user?.image ? (
          <img
            src={session.user.image}
            alt={session.user.name || "User avatar"}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-semibold text-gray-700">{getInitials()}</span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg ring-1 ring-gray-200 z-10"
          role="menu"
          aria-orientation="vertical"
        >
          {/* User Info Section */}
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900">{session.user?.name}</p>
            <p className="text-xs text-gray-600">{session.user?.email}</p>
          </div>

          {/* Dashboard Link */}
          <Link
            href="/dashboard"
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            role="menuitem"
            onClick={() => setIsOpen(false)}
          >
            Dashboard
          </Link>

          {/* Sign Out Button */}
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            role="menuitem"
          >
            Sign Out
          </button>
        </div>
      )}

      {/* Close menu on click outside */}
      {isOpen && (
        <div className="fixed inset-0" onClick={() => setIsOpen(false)} aria-hidden="true" />
      )}
    </div>
  );
}
