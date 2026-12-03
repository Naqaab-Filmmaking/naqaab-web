import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MemberDirectory } from "@/components/members/MemberDirectory";
import { getMember } from "@/lib/auth";
import { listMembers } from "@/lib/members";

export const metadata: Metadata = { title: "Members", robots: { index: false } };

export default function MembersPage() {
  return (
    <main className="gutter min-h-[70vh] pb-28 pt-8 md:pt-12">
      <p className="mb-2 text-[15px] font-bold text-gold">Members only</p>
      <h1 className="headline">Everyone in Naqaab</h1>
      <Suspense fallback={<p className="mt-8 text-ink-300">Loading members…</p>}>
        <Directory />
      </Suspense>
    </main>
  );
}

async function Directory() {
  if (!(await getMember())) redirect("/login");
  const members = await listMembers();
  return <MemberDirectory members={members} />;
}
