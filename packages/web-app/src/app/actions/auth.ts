"use server";

import { signIn as nextAuthSignIn } from "@/auth";

export async function signInWithGoogle() {
  await nextAuthSignIn("google", { redirectTo: "/" });
}
