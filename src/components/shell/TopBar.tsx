"use client";

import { Bookmark, KeyRound, LayoutGrid, LogIn, LogOut, UserPlus, UserRound, VenetianMask } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SplashLink } from "@/components/motion/Splash";
import { Logo } from "@/components/ui/Logo";
import { ExperienceToggle } from "./ExperienceToggle";
import { logout } from "@/app/actions";
import { cn } from "@/lib/cn";

export type TopBarMember = { name: string; department: string } | null;
type Panel = "bookmark" | "profile" | null;

/**
 * Top bar (PRD Changes v1.3): logo on the left; on the right an iOS-style
 * Naqaab / NQ Picks segmented control, then Prime Video–style icons:
 * Explore Movies (grid), watchlist (bookmark) and the profile avatar, which reveals
 * Member login / Join Naqaab for guests.
 */
export function TopBar({ member }: { member: TopBarMember }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const wrap = useRef<HTMLDivElement>(null);
  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 40));

  useEffect(() => {
    if (!panel) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  const toggle = (p: Panel) => setPanel((cur) => (cur === p ? null : p));
  const close = () => setPanel(null);
  const initials = member?.name.split(/\s+/).slice(0, 2).map((p) => p[0]).join("");
  const onMovies = pathname.startsWith("/movies");

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-[72px] transition-[background,backdrop-filter,border-color] duration-500",
        solid ? "border-b border-white/6 bg-ink-950/75 backdrop-blur-xl" : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="flex h-full items-center gap-3 pl-4 pr-3 sm:pl-5 sm:pr-4 md:pl-[31px] md:pr-8 lg:pr-12">
        <span className="sm:hidden">
          <Logo compact />
        </span>
        <span className="hidden sm:block">
          <Logo />
        </span>

        <div ref={wrap} className="relative ml-auto flex items-center gap-1.5 sm:gap-3">
          <ExperienceToggle pathname={pathname} member={!!member} />

          <div className="flex items-center gap-0.5 sm:gap-1">
            <SplashLink
              href="/movies"
              onClick={(e) => {
                close();
                if (onMovies) e.preventDefault(); // already there: no splash
              }}
              aria-label="Explore Movies"
              title="Explore Movies"
              aria-current={onMovies ? "page" : undefined}
              className={cn(iconCls, onMovies && "bg-white/12 text-paper")}
            >
              <LayoutGrid size={21} strokeWidth={1.8} />
            </SplashLink>
            <button
              onClick={() => toggle("bookmark")}
              aria-label="Watchlist"
              title="Watchlist"
              aria-expanded={panel === "bookmark"}
              className={cn(iconCls, "hidden sm:grid", panel === "bookmark" && "bg-white/12 text-paper")}
            >
              <Bookmark size={21} strokeWidth={1.8} />
            </button>
          </div>

          <button
            onClick={() => toggle("profile")}
            aria-expanded={panel === "profile"}
            aria-label={member ? "Account menu" : "Log in or join"}
            className={cn(
              "grid size-10 place-items-center rounded-full text-sm font-bold transition sm:size-11",
              member ? "bg-gradient-to-br from-gold to-gold-deep text-ink-950" : "bg-gradient-to-br from-[#b4495e] to-[#7a2d55] text-paper",
              panel === "profile" ? "ring-2 ring-paper ring-offset-2 ring-offset-ink-950" : "hover:ring-2 hover:ring-white/40",
            )}
          >
            {member ? initials : <UserRound size={21} strokeWidth={1.8} />}
          </button>

          <AnimatePresence>
            {panel && (
              <motion.div
                key={panel}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 top-[calc(100%+12px)] max-h-[calc(100dvh-11rem)] w-72 origin-top-right overflow-y-auto rounded-2xl border border-white/10 bg-ink-850/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl"
              >
                {panel === "bookmark" && (
                  <div className="p-4">
                    <p className="font-bold">Your watchlist</p>
                    <p className="mt-1 text-sm text-ink-400">
                      {member ? "Save films to watch later. Arriving with NQ Picks." : "Members can save films to watch later."}
                    </p>
                    {!member && (
                      <Link href="/login" onClick={close} className="mt-4 inline-flex text-sm font-semibold text-gold">
                        Member login →
                      </Link>
                    )}
                  </div>
                )}
                {panel === "profile" &&
                  (member ? (
                    <div>
                      <div className="flex items-center gap-3 px-3 py-3">
                        <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-gold to-gold-deep font-bold text-ink-950">{initials}</span>
                        <div>
                          <p className="font-semibold leading-tight">{member.name}</p>
                          <p className="text-xs text-ink-400">{member.department} · Club member</p>
                        </div>
                      </div>
                      <div className="my-1 h-px bg-white/8" />
                      <MenuLink href="/picks" icon={<VenetianMask size={17} />} onPick={close} note="Soon">
                        NQ Picks
                      </MenuLink>
                      <MenuLink href="/account" icon={<KeyRound size={17} />} onPick={close}>
                        Change password
                      </MenuLink>
                      <form action={logout}>
                        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-ink-300 transition hover:bg-white/6 hover:text-paper">
                          <LogOut size={17} /> Log out
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="p-2">
                      <p className="px-2 pb-3 pt-1 text-sm text-ink-400">Naqaab members log in here. Not a member yet? Join the waitlist for recruitments.</p>
                      <Link
                        href="/login"
                        onClick={close}
                        className="press flex items-center justify-center gap-2 rounded-xl bg-paper py-3 font-bold text-ink-950 transition hover:bg-white"
                      >
                        <LogIn size={17} /> Member login
                      </Link>
                      <Link
                        href="/join"
                        onClick={close}
                        className="press mt-2 flex items-center justify-center gap-2 rounded-xl bg-gold py-3 font-bold text-ink-950 transition hover:bg-gold-soft"
                      >
                        <UserPlus size={17} /> Join Naqaab
                      </Link>
                    </div>
                  ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

/**
 * iOS-style segmented control: a frosted track with a raised thumb that springs
 * between the two segments. Picks gets a gold thumb so the mode change is felt.
 */
function MenuLink({ href, icon, children, onPick, note }: { href: string; icon: ReactNode; children: ReactNode; onPick: () => void; note?: string }) {
  return (
    <Link href={href} onClick={onPick} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-300 transition hover:bg-white/6 hover:text-paper">
      {icon} {children}
      {note && <span className="ml-auto rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">{note}</span>}
    </Link>
  );
}

const iconCls = "grid size-10 place-items-center rounded-full text-paper/85 transition hover:bg-white/8 hover:text-paper sm:size-11";
