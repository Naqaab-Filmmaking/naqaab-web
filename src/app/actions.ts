"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { encodeSession, getSession, sessionCookieOptions, SESSION_COOKIE, signIn } from "@/lib/auth";
import { findMember, updateAccount } from "@/lib/members";
import { hashPassword, verifyPassword } from "@/lib/password.mjs";

export type FormState = { error?: string };

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter the email and password Naqaab sent you." };

  let user;
  try {
    user = await signIn(email, password);
  } catch (e) {
    console.error("[login]", e);
    return { error: "We can't check that right now. Try again in a minute." };
  }
  if (!user) return { error: "That email and password don't match. After several wrong tries, wait 15 minutes." };

  (await cookies()).set(SESSION_COOKIE, encodeSession(user.id, user.passwordHash), sessionCookieOptions);
  redirect(user.mustChange ? "/account" : "/");
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.demo) return { error: "Test accounts can't change their password." };

  const next = String(form.get("next") ?? "");
  if (next.length < 10) return { error: "Use at least 10 characters." };
  if (next !== form.get("confirm")) return { error: "The two new passwords don't match." };

  const hash = (await findMember("id", session.member.id))?.account?.password_hash;
  if (!session.mustChange && !(await verifyPassword(String(form.get("current") ?? ""), hash))) return { error: "Your current password isn't right." };
  if (await verifyPassword(next, hash)) return { error: "Choose a password you aren't already using." };

  const passwordHash = await hashPassword(next);
  await updateAccount(session.member.id, { password_hash: passwordHash, must_change: false });
  (await cookies()).set(SESSION_COOKIE, encodeSession(session.member.id, passwordHash), sessionCookieOptions);
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
