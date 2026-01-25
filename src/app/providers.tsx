"use client";

import { SessionProvider } from "next-auth/react";
import { SWRConfig } from "swr";

interface ProvidersProps {
  children: React.ReactNode;
}

/**
 * Providers Component
 * Wraps the application with necessary providers:
 * - SessionProvider for NextAuth
 * - SWRConfig for client-side data fetching
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <SWRConfig
        value={{
          revalidateOnFocus: false,
          revalidateOnReconnect: false,
          dedupingInterval: 60000,
        }}
      >
        {children}
      </SWRConfig>
    </SessionProvider>
  );
}
