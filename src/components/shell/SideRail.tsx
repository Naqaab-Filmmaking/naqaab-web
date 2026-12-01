"use client";

import { Clapperboard, House, Images, Ticket, Users, UsersRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import { useEffect, useState } from "react";
import { railItems, type SectionId } from "@/lib/sections";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/cn";

const ICONS: Partial<Record<SectionId, LucideIcon>> = {
  hero: House,
  productions: Clapperboard,
  collective: Users,
  events: Ticket,
  gallery: Images,
  team: UsersRound,
};

// Geometry (px). v1.9: the rail sits on the same vertical axis as the logo mask (x = 48 on
// desktop: nav at left 24, width 48), and its bubble ends at x ≈ 92, clear of content at 128.
const W = 48; // rail width
const PITCH = 48; // distance between item centres
const PAD = 8; // rail padding top/bottom
const BLOB = 48; // bubble that merges with the rail
const DOT = 38; // gold disc inside the bubble
const OUT = 44; // bubble centre x (rail is 0…W, so the bubble sticks out ~20px)
const RAIL = "#1c1917"; // ink-800: a dark surface like the top-bar controls

/**
 * Liquid side rail (PRD Changes v1.8).
 * The rail and a paper bubble share an SVG "goo" filter (blur + alpha threshold), so wherever
 * the bubble sits the rail bulges around it with soft fillets, like a drop pulling out of it.
 * The bubble follows the section on screen on a spring and stretches with its speed, so moving
 * between sections looks like liquid flowing down the rail. Off Home it is absorbed back in.
 */
export function SideRail({ sections }: { sections: SectionId[] }) {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const reduce = useReducedMotion();
  const items = railItems.filter((i) => sections.includes(i.section));
  const [active, setActive] = useState<SectionId>("hero");
  const [hover, setHover] = useState<string | null>(null);
  const index = Math.max(0, items.findIndex((i) => i.section === active));
  const centre = (i: number) => PAD + PITCH / 2 + i * PITCH;

  // Bubble position on a soft spring, plus squash-and-stretch from its velocity.
  const y = useSpring(centre(0), reduce ? { stiffness: 2000, damping: 200 } : { stiffness: 170, damping: 19, mass: 0.9 });
  const vy = useVelocity(y);
  const stretch = useTransform(vy, [-1600, 0, 1600], [1.45, 1, 1.45], { clamp: true });
  const squash = useTransform(stretch, (s) => 1 / Math.sqrt(s));
  const blobX = useSpring(onHome ? OUT : W / 2, { stiffness: 220, damping: 22 });
  const blobScale = useSpring(onHome ? 1 : 0.4, { stiffness: 220, damping: 22 });

  useEffect(() => {
    y.set(centre(index));
  }, [index, y]);
  useEffect(() => {
    blobX.set(onHome ? OUT : W / 2);
    blobScale.set(onHome ? 1 : 0.4);
  }, [onHome, blobX, blobScale]);

  useEffect(() => {
    if (!onHome) return;
    const els = sections.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!hit) return;
        // Sections without a rail item (Picks teaser, Join) light up the nearest item above them.
        const at = sections.indexOf(hit.target.id as SectionId);
        const owner = sections.slice(0, at + 1).reverse().find((s) => railItems.some((r) => r.section === s));
        if (owner) setActive(owner);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onHome, sections]);

  const H = PAD * 2 + items.length * PITCH;
  const blobTop = useTransform(y, (v) => v - BLOB / 2);
  const blobLeft = useTransform(blobX, (v) => v - BLOB / 2);
  const dotTop = useTransform(y, (v) => v - DOT / 2);

  return (
    <nav aria-label="Sections" className="fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 md:block" style={{ width: W, height: H }}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id="nq-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="goo" />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </svg>

      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        className="relative h-full w-full"
      >
        {/* Liquid layer: rail + bubble melt together through the goo filter. The drop-shadows
            follow the merged shape, giving it a hairline edge and depth like the top-bar pills. */}
        <div aria-hidden className="absolute inset-0 [filter:drop-shadow(0_0_0.75px_rgba(255,255,255,0.22))_drop-shadow(0_14px_28px_rgba(0,0,0,0.55))]">
        <div className="absolute inset-0" style={{ filter: "url(#nq-goo)" }}>
          <div className="absolute inset-0 rounded-full" style={{ background: RAIL }} />
          <motion.div
            className="absolute rounded-full"
            style={{ background: RAIL, width: BLOB, height: BLOB, top: blobTop, left: blobLeft, scaleY: stretch, scaleX: squash, scale: blobScale }}
          />
        </div>
        </div>

        {/* Gold disc riding inside the bubble. */}
        <motion.div
          aria-hidden
          className="absolute rounded-full bg-gold shadow-[0_6px_18px_rgba(201,154,62,0.55)]"
          style={{ width: DOT, height: DOT, top: dotTop, left: OUT - DOT / 2, scaleY: stretch, scaleX: squash }}
          animate={{ opacity: onHome ? 1 : 0, scale: onHome ? 1 : 0.3 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        />

        {/* Icons */}
        {items.map((item, i) => {
          const Icon = ICONS[item.id] ?? House;
          const on = onHome && i === index;
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={(e) => {
                if (onHome && scrollToSection(item.section)) e.preventDefault();
              }}
              onMouseEnter={() => setHover(item.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(item.id)}
              onBlur={() => setHover(null)}
              aria-current={on ? "true" : undefined}
              aria-label={item.label}
              className="absolute grid size-10 place-items-center rounded-full"
              style={{ top: centre(i) - 20, left: W / 2 - 20 }}
            >
              <motion.span
                className="grid place-items-center"
                animate={{ x: on ? OUT - W / 2 : 0, scale: on ? 1.08 : 1 }}
                whileHover={{ scale: on ? 1.08 : 1.15 }}
                whileTap={{ scale: 0.88 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Icon size={18} strokeWidth={on ? 2.3 : 1.8} className={cn("transition-colors duration-300", on ? "text-ink-950" : "text-ink-400 hover:text-paper")} />
              </motion.span>
              <AnimatePresence>
                {hover === item.id && (
                  <motion.span
                    initial={{ opacity: 0, x: -8, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -6, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="pointer-events-none absolute left-[76px] whitespace-nowrap rounded-full border border-white/10 bg-ink-850/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-paper shadow-lg backdrop-blur-xl"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </motion.div>
    </nav>
  );
}
