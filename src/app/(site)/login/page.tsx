import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms/LoginForm";
import { Reveal } from "@/components/motion/Reveal";
import { MaskMark } from "@/components/ui/Logo";
import { demoLoginEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Member login" };

export default function LoginPage() {
  return (
    <main className="grid min-h-[70vh] place-items-center px-5 py-16 md:pl-[128px] md:pr-14">
      <Reveal className="w-full max-w-md">
        <div className="rounded-3xl border border-white/8 bg-ink-850 p-8 md:p-10">
          <MaskMark size={48} />
          <h1 className="type-wide mt-6 text-3xl font-black">Member login</h1>
          <p className="mt-2 text-ink-400">Use the email and password Naqaab sent you. First time? You’ll set a new password.</p>
          <div className="mt-8">
            <LoginForm />
          </div>
          {demoLoginEnabled() && (
            <p className="mt-6 rounded-xl border border-dashed border-gold/40 p-4 text-xs leading-relaxed text-ink-300">
              <span className="font-bold text-gold">Demo mode.</span> Accounts are not connected yet. Try <span className="select-all font-mono">member@naqaab.demo</span> with password{" "}
              <span className="select-all font-mono">naqaab-demo</span>.
            </p>
          )}
        </div>
        <p className="mt-6 text-center text-sm text-ink-400">
          Not a member yet?{" "}
          <Link href="/join" className="font-semibold text-gold hover:underline">
            Join the waitlist
          </Link>
        </p>
      </Reveal>
    </main>
  );
}
