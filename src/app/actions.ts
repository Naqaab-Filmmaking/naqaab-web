"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { encodeSession, sessionCookieOptions, SESSION_COOKIE, verifyDemoCredentials } from "@/lib/auth";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter the email and password Naqaab sent you." };

  // TODO(launch): replace with Supabase Auth (signInWithPassword) and the forced
  // password change on first login (PRD ACC-02/03). See BUILDSHEET.md.
  const member = verifyDemoCredentials(email, password);
  if (!member) return { error: "That email and password don't match a Naqaab member account." };

  (await cookies()).set(SESSION_COOKIE, encodeSession(member.id), sessionCookieOptions);
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
