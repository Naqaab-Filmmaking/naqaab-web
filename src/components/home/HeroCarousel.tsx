"use client";

import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Info, Play, Plus, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SplashLink } from "@/components/motion/Splash";
import type { HeroSlide } from "@/content/slides";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;
const INTERVAL = 8000;

/**
 * Prime Video–style hero carousel (PRD Changes v1.2).
 * Auto-advances every 8 s, pauses on hover or keyboard focus, supports arrows, dots,
 * swipe and ←/→ keys, and stays still for visitors who prefer reduced motion.
 */
export function HeroCarousel({ slides, memberName }: { slides: HeroSlide[]; memberName?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dir, setDir] = useState(1);
  const touchX = useRef<number | null>(null);
  const n = slides.length;

  const go = useCallback(
    (next: number, d = next > i ? 1 : -1) => {
      setDir(d);
      setI(((next % n) + n) % n);
    },
    [i, n],
  );

  useEffect(() => {
    if (reduce || paused || n < 2) return;
    const t = setTimeout(() => go(i + 1, 1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, reduce, n, go]);

  const s = slides[i];
  const CtaLink = s.cta.href === "/movies" ? SplashLink : Link;
  const first = memberName?.split(/\s+/)[0];
  const title = s.id === "welcome" && first ? `Welcome back, ${first}.` : s.title;

  return (
    <section
      id="hero"
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative -mt-[72px] h-[min(calc(100svh-8rem),880px)] min-h-[580px] md:h-[min(calc(100svh-2.5rem),880px)] md:min-h-[585px] overflow-hidden bg-ink-950"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1, 1);
        if (e.key === "ArrowLeft") go(i - 1, -1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {/* Art */}
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={s.id}
          className="grain absolute inset-0"
          initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease }}
        >
          <SlideArt slide={s} reduce={!!reduce} />
        </motion.div>
      </AnimatePresence>
      {/* Text sits below the picture on small screens and beside it on wide ones. The shade covers the
          text side almost fully, so words inside a photo or poster never show through. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 from-25% via-ink-950/90 via-62% to-ink-950/10 xl:bg-gradient-to-r xl:from-15% xl:via-ink-950/95 xl:via-54% xl:to-transparent xl:to-74%" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-ink-950 via-ink-950/60 to-transparent" />

      {/* Keeps the top bar readable over posters */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-950/90 from-35% to-transparent" />

      {/* Copy */}
      <div className="relative flex h-full items-end pb-20 pt-20 xl:items-center">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={s.id}
            initial={{ opacity: 0, x: reduce ? 0 : 30 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduce ? 0 : -20 * dir }}
            transition={{ duration: 0.6, ease }}
            className="w-full max-w-[760px] px-5 md:pl-[128px]"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${title}`}
          >
            <p className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{s.eyebrow}</p>
            <h1 className="type-wide display text-[clamp(2.4rem,min(7.2vw,11.5svh),6.4rem)]">{title}</h1>
            {s.meta && <p className="mt-4 text-base font-bold text-paper/95 md:text-lg">{s.meta}</p>}
            {s.status && (
              <p className={cn("mt-3 flex items-center gap-2 font-bold", s.status.tone === "green" ? "text-ok" : "text-gold")}>
                <TrendingUp size={20} strokeWidth={2.4} /> {s.status.text}
              </p>
            )}
            <p className="mt-3 line-clamp-3 max-w-xl text-base leading-relaxed text-paper/85 md:line-clamp-2 md:text-lg">{s.synopsis}</p>
            <div className="mt-5 flex items-center gap-3">
              <CtaLink
                href={s.cta.href}
                className="press sheen inline-flex h-14 items-center gap-3 rounded-xl bg-paper pl-5 pr-6 text-lg font-bold text-ink-950 transition hover:bg-white md:h-16"
              >
                {s.cta.icon === "play" ? <Play size={22} fill="currentColor" /> : <ArrowRight size={22} />}
                {s.cta.label}
              </CtaLink>
              <RoundAction href={memberName ? "/picks" : "/login"} label="Add to watchlist">
                <Plus size={24} />
              </RoundAction>
              {s.infoHref && (
                <RoundAction href={s.infoHref} label="More details">
                  <Info size={24} />
                </RoundAction>
              )}
            </div>
            {s.trust && (
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-paper/85">
                <BadgeCheck size={18} className="text-gold" /> {s.trust}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      {n > 1 && (
        <>
          {/* Arrows live bottom-right (v1.9) so the left lane belongs to the side rail. */}
          <div className="absolute bottom-6 right-6 hidden items-center gap-2 md:right-14 md:flex">
            {s.badge && (
              <span className="mr-2 rounded bg-ink-700/80 px-2 py-1 text-xs font-bold uppercase tracking-wider text-paper backdrop-blur">{s.badge}</span>
            )}
            {[
              { label: "Previous slide", d: -1, Icon: ChevronLeft },
              { label: "Next slide", d: 1, Icon: ChevronRight },
            ].map(({ label, d, Icon }) => (
              <motion.button
                key={label}
                onClick={() => go(i + d, d)}
                aria-label={label}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="grid size-11 place-items-center rounded-full border border-white/12 bg-ink-850/60 text-paper/85 backdrop-blur-xl transition-colors hover:bg-ink-700/80 hover:text-paper"
              >
                <Icon size={20} strokeWidth={2} />
              </motion.button>
            ))}
          </div>
          <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2" role="tablist" aria-label="Slides">
            {slides.map((sl, k) => (
              <button
                key={sl.id}
                role="tab"
                aria-selected={k === i}
                aria-label={`Go to slide ${k + 1}`}
                onClick={() => go(k)}
                className="group flex h-6 items-center transition-all duration-500 ease-[var(--ease-cinema)]"
                style={{ width: k === i ? 28 : 8 }}
              >
                {/* 24px-tall hit area around an 8px dot (v1.10, phone tap targets) */}
                <span className="relative h-2 w-full overflow-hidden rounded-full bg-paper/30 transition-colors group-hover:bg-paper/55">
                  {k === i && !reduce && !paused && (
                    <motion.span
                      key={`${sl.id}-${i}`}
                      className="absolute inset-y-0 left-0 bg-paper"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: INTERVAL / 1000, ease: "linear" }}
                    />
                  )}
                  {k === i && (reduce || paused) && <span className="absolute inset-0 bg-paper" />}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {s.badge && (
        <span className="absolute bottom-7 right-6 rounded md:hidden bg-ink-700/80 px-2 py-1 text-xs font-bold uppercase tracking-wider text-paper backdrop-blur md:right-14">
          {s.badge}
        </span>
      )}
    </section>
  );
}

function SlideArt({ slide, reduce }: { slide: HeroSlide; reduce: boolean }) {
  const [videoFailed, setVideoFailed] = useState(false);
  if (slide.keyArt) {
    const k = slide.keyArt;
    return (
      <>
        {/* Warm stage light behind a designed title card (no poster for this film yet). */}
        <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_78%_45%,rgba(226,182,95,0.28),transparent_65%)]" />
        <Image src="/media/brand/mask.png" alt="" width={900} height={900} className="absolute -right-[8%] top-1/2 w-[70vw] max-w-[900px] -translate-y-1/2 opacity-[0.06] xl:hidden" />
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 30, rotate: reduce ? 0 : 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1.1, ease, delay: 0.15 }}
          className="absolute bottom-[30%] right-[7%] top-[13%] hidden aspect-[1/1.414] overflow-hidden rounded-2xl bg-gradient-to-br from-[#2a2117] via-ink-850 to-ink-950 shadow-[0_40px_120px_rgba(0,0,0,0.7)] ring-1 ring-gold/25 xl:flex xl:flex-col xl:justify-end xl:p-8"
        >
          <Image src="/media/brand/mask.png" alt="" width={420} height={420} className="absolute -right-16 -top-10 opacity-[0.12]" />
          <div className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(70%_60%_at_30%_0%,rgba(226,182,95,0.22),transparent)]" />
          <span className="relative mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-gold">{k.kicker}</span>
          <span className="type-wide display relative text-[clamp(1.5rem,2.1vw,2.3rem)] leading-[0.95]">{k.title}</span>
          {k.line && <span className="relative mt-4 max-w-[16rem] text-sm font-semibold text-paper/75">{k.line}</span>}
        </motion.div>
      </>
    );
  }
  if (slide.poster && !slide.art) {
    return (
      <>
        <Image src={slide.poster} alt="" fill sizes="100vw" className="scale-125 object-cover opacity-40 blur-3xl" priority />
        <div className="absolute right-[6%] top-[calc(50%+4px)] hidden aspect-[1/1.414] w-[min(28vw,calc((min(100svh,880px)-240px)/1.414))] -translate-y-1/2 overflow-hidden rounded-2xl shadow-[0_40px_120px_rgba(0,0,0,0.7)] ring-1 ring-white/10 xl:block">
          <Image src={slide.poster} alt="" fill sizes="40vw" className="object-cover" priority />
        </div>
        <div className="absolute inset-0 xl:hidden">
          <Image src={slide.poster} alt="" fill sizes="100vw" className="object-cover object-top opacity-70" />
        </div>
      </>
    );
  }
  return (
    <>
      {slide.art && <Image src={slide.art} alt="" fill sizes="100vw" priority className="object-cover object-[65%_45%]" />}
      {slide.video && !reduce && !videoFailed && (
        <video
          className="absolute inset-0 h-full w-full object-cover object-[65%_45%]"
          autoPlay
          muted
          playsInline
          preload="auto"
          poster={slide.art}
          onError={() => setVideoFailed(true)}
        >
          <source src={slide.video.webm} type="video/webm" />
          <source src={slide.video.mp4} type="video/mp4" />
        </video>
      )}
    </>
  );
}

function RoundAction({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="press grid size-14 place-items-center rounded-full bg-ink-600/70 text-paper backdrop-blur transition hover:bg-ink-500 md:size-16"
    >
      {children}
    </Link>
  );
}
