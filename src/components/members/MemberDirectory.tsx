"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { DirectoryEntry } from "@/lib/members";
import { cn } from "@/lib/cn";
import { T } from "@/components/T";

const FILTERS = ["Everyone", "Board", "Mancom", "Workcom"];

export function MemberDirectory({ members }: { members: DirectoryEntry[] }) {
  const [filter, setFilter] = useState("Everyone");
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const found = members.filter((m) => (filter === "Everyone" || m.committee === filter) && `${m.name} ${m.title}`.toLowerCase().includes(needle));

  return (
    <>
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center">
        <label className="relative md:w-80">
          <span className="sr-only"><T>Search members</T></span>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a name or role" className="w-full rounded-full border border-white/12 bg-ink-900 py-3 pl-11 pr-4 focus:border-gold/60 focus:outline-none" />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by committee">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={cn("press rounded-lg px-3.5 py-1.5 text-sm font-semibold", filter === f ? "bg-paper text-ink-950" : "bg-white/8 text-paper/90 hover:bg-white/14")}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-sm text-ink-300" aria-live="polite">
        {found.length} <T>{found.length === 1 ? "member" : "members"}</T>
      </p>
      <ul className="mt-3 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
        {found.map((m) => (
          <li key={m.id} className="flex min-w-0 items-baseline justify-between gap-4 border-b border-white/8 py-3">
            <span className="min-w-0 font-semibold">{m.name}</span>
            <span className={cn("max-w-[55%] text-right text-sm", m.committee === "Board" ? "font-semibold text-gold" : "text-ink-300")}>{m.title}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
