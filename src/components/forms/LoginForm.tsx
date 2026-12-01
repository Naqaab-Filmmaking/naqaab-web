"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="w-full rounded-xl border border-white/10 bg-ink-900 px-4 py-3.5 focus:border-gold/60 focus:outline-none" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="w-full rounded-xl border border-white/10 bg-ink-900 px-4 py-3.5 focus:border-gold/60 focus:outline-none" />
      </div>
      {state.error && <p role="alert" className="rounded-xl bg-alert/15 px-4 py-3 text-sm text-[#ff9b8b]">{state.error}</p>}
      <button disabled={pending} className="press inline-flex w-full items-center justify-center gap-2 rounded-xl bg-paper py-4 font-bold text-ink-950 transition hover:bg-white disabled:opacity-60">
        {pending && <Loader2 size={18} className="animate-spin" />} Log in
      </button>
    </form>
  );
}
