"use server";

import { signOut as nextAuthSignOut } from "@/auth";

export async function signOutUser() {
  await nextAuthSignOut({ redirectTo: "/" });
}
