import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PasswordForm } from "@/components/forms/PasswordForm";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Your password", robots: { index: false } };

export default function AccountPage() {
  return (
    <main className="grid min-h-[70vh] place-items-center px-5 py-16 md:pl-[128px] md:pr-14">
      <div className="w-full max-w-md rounded-3xl border border-white/8 bg-ink-850 p-8 md:p-10">
        <Suspense fallback={<div className="h-80" />}>
          <Account />
        </Suspense>
      </div>
    </main>
  );
}

async function Account() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <>
      <h1 className="type-wide text-3xl font-black">{session.mustChange ? `Welcome, ${session.member.name.split(" ")[0]}.` : "Change password"}</h1>
      <p className="mb-8 mt-2 text-ink-300">{session.mustChange ? "Replace your temporary password to finish signing in." : "This signs you out on your other devices."}</p>
      <PasswordForm first={session.mustChange} />
    </>
  );
}
