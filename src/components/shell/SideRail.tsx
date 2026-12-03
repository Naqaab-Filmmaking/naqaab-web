"use client";

import { Clapperboard, House, Images, Ticket, Users, UsersRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useId, useState } from "react";
import { railItems, type RailItem, type SectionId } from "@/lib/sections";
import { scrollToSection } from "@/components/motion/SmoothScroll";

const ICONS: Partial<Record<SectionId, LucideIcon>> = {
  hero: House,
  productions: Clapperboard,
  collective: Users,
  events: Ticket,
  gallery: Images,
  team: UsersRound,
};

/** Pages that belong to an item. On any other page the bite closes and the rail rests. */
const PAGES: [string, SectionId][] = [
  ["/movies", "productions"],
  ["/events", "events"],
  ["/members", "team"],
];

// Geometry (px). The rail's centre line is x = 48, shared with the logo.
const W = 56;
const PITCH = 52; // distance between item centres
const ROUND = 24; // corner radius of the rail
const PAD = 34; // keeps the whole bite clear of the rounded ends
const H = (count: number) => PAD * 2 + count * PITCH;
const DOT = 42; // gold disc
const BITE = 26; // radius of the bite around the disc
const FILLET = 12; // radius that rounds the bite into the rail's edge
const CX = W - 14; // centre of the disc and the bite
const CLOSED = BITE + FILLET + W - FILLET - CX; // moved this far right, the bite has left the rail

const centre = (i: number) => PAD + PITCH / 2 + i * PITCH;

/** The bite at height y, pushed right by `shift`. Its corners always meet the rail's edge smoothly. */
function bite(y: number, shift: number) {
  const cx = CX + shift;
  const dx = W - FILLET - cx;
  const reach = Math.sqrt(Math.max(0, (BITE + FILLET) ** 2 - dx ** 2));
  if (!reach) return "M0 0";
  const k = BITE / (BITE + FILLET);
  const tx = cx + k * dx;
  const arc = `A${FILLET} ${FILLET} 0 0 1`;
  return (
    `M${W + 2} ${y - reach}H${W}${arc} ${tx} ${y - k * reach}` +
    `A${BITE} ${BITE} 0 ${dx > 0 ? 1 : 0} 0 ${tx} ${y + k * reach}${arc} ${W} ${y + reach}H${W + 2}Z`
  );
}

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/**
 * Side rail (v1.16): a dark rail with the current item on a gold disc, set in a bite taken out of its edge.
 * On Home the disc follows the scroll: it rests on an icon while its section is
 * on screen and glides to the next as the sections change. On other pages it glides to the matching item.
 */
export function SideRail({ sections }: { sections: SectionId[] }) {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const reduce = useReducedMotion();
  const mask = useId();
  const items = railItems.filter((i) => sections.includes(i.section));
  const page = PAGES.find(([path]) => pathname.startsWith(path))?.[1];
  const pageIndex = items.findIndex((i) => i.id === page);
  const [scrolled, setScrolled] = useState(0);
  const index = onHome ? scrolled : pageIndex;
  const open = index >= 0;

  const spring = reduce ? { stiffness: 2000, damping: 200 } : { stiffness: 130, damping: 22, mass: 0.8 };
  const y = useSpring(centre(0), spring);
  const shift = useSpring(open ? 0 : CLOSED, spring);
  const path = useTransform([y, shift], ([at, by]: number[]) => bite(at, by));
  const dotY = useTransform(y, (v) => v - DOT / 2);
  const shown = useTransform(shift, [0, CLOSED], [1, 0]);
  const dotScale = useTransform(shift, [0, CLOSED], [1, 0.2]);

  useEffect(() => shift.set(open ? 0 : CLOSED), [open, shift]);

  useEffect(() => {
    if (!onHome) {
      if (pageIndex >= 0) y.set(centre(pageIndex));
      return;
    }
    const ids = railItems.filter((i) => sections.includes(i.section)).map((i) => i.section);
    let rest: ReturnType<typeof setTimeout> | undefined;
    const follow = () => {
      const line = innerHeight * 0.5;
      const travel = innerHeight * 0.2;
      // Each section after the first adds one step as its top passes the middle of the screen.
      let at = 0;
      for (const id of ids.slice(1)) {
        const el = document.getElementById(id);
        if (el) at += smooth((line + travel - el.getBoundingClientRect().top) / (2 * travel));
      }
      y.set(centre(reduce ? Math.round(at) : at));
      setScrolled(Math.round(at));
      clearTimeout(rest);
      rest = setTimeout(() => y.set(centre(Math.round(at))), 140); // scrolling stopped: settle on an icon
    };
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    return () => {
      clearTimeout(rest);
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  }, [onHome, pageIndex, sections, reduce, y]);

  const height = H(items.length);

  return (
    <nav aria-label="Sections" className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 md:block" style={{ width: W, height }}>
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        className="relative h-full w-full"
      >
        <svg aria-hidden width={W} height={height} className="absolute inset-0 overflow-visible [filter:drop-shadow(0_0_0.75px_rgba(255,255,255,0.45))_drop-shadow(0_12px_24px_rgba(0,0,0,0.4))]">
          <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={height}>
            <rect width={W} height={height} rx={ROUND} fill="#fff" />
            <motion.path d={path} fill="#000" />
          </mask>
          <rect width={W} height={height} rx={ROUND} className="fill-ink-700" mask={`url(#${mask})`} />
        </svg>

        <motion.div
          aria-hidden
          className="absolute rounded-full bg-gradient-to-b from-gold-soft to-gold shadow-[0_4px_16px_rgba(0,0,0,0.35)]"
          style={{ width: DOT, height: DOT, left: CX - DOT / 2, top: 0, y: dotY, x: shift, opacity: shown, scale: dotScale }}
        />

        {items.map((item, i) => (
          <Item key={item.id} item={item} at={centre(i)} y={y} shown={shown} current={i === index} onHome={onHome} />
        ))}
      </motion.div>
    </nav>
  );
}

function Item({ item, at, y, shown, current, onHome }: { item: RailItem; at: number; y: MotionValue<number>; shown: MotionValue<number>; current: boolean; onHome: boolean }) {
  const [hover, setHover] = useState(false);
  const Icon = ICONS[item.id] ?? House;
  // 1 when the disc is right behind this icon, 0 once it has left.
  const near = useTransform([y, shown], ([disc, on]: number[]) => Math.max(0, 1 - Math.abs(disc - at) / (DOT * 0.6)) * on);
  const color = useTransform(near, [0, 0.6], ["#b5ada3", "#080706"]);
  const x = useTransform(near, [0, 1], [0, CX - W / 2]);
  const scale = useTransform(near, [0, 1], [1, 1.14]);

  return (
    <Link
      href={item.href}
      onClick={(e) => {
        if (onHome && scrollToSection(item.section)) e.preventDefault();
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-current={current ? "true" : undefined}
      aria-label={item.label}
      className="group absolute grid size-11 place-items-center rounded-full"
      style={{ top: at - 22, left: W / 2 - 22 }}
    >
      <motion.span className="grid place-items-center" style={{ color, x, scale }}>
        <Icon size={19} strokeWidth={1.9} className="transition-transform duration-300 group-hover:scale-110 group-active:scale-90" />
      </motion.span>
      <AnimatePresence>
        {hover && (
          <motion.span
            initial={{ opacity: 0, x: -8, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -6, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="pointer-events-none absolute left-[70px] whitespace-nowrap rounded-full border border-white/10 bg-ink-850/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-paper shadow-lg backdrop-blur-xl"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}
