"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { WatchlistButton } from "./WatchlistButton";
import { T } from "@/components/T";

const REST = 170; // ms the cursor rests on a poster before it grows
const GROW = 1.3;
const SHAPE = 1.414; // poster height / width
const EDGE = 12;
const TOP = 84; // clear of the top bar

type Props = { slug: string; title: string; brief: string; art: ReactNode; className: string; children: ReactNode };
type Box = { left: number; top: number; width: number; x: number; y: number; scale: number };

/** The grown poster's place on the page, and the transform that puts it back on the thumbnail. */
function grow(r: DOMRect): Box {
  const room = (innerHeight - TOP - EDGE) / SHAPE;
  const width = Math.max(r.width, Math.min(Math.max(300, r.width * GROW), room));
  const height = width * SHAPE;
  const fit = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));
  const left = fit(r.left + (r.width - width) / 2, EDGE, document.documentElement.clientWidth - width - EDGE);
  const top = fit(r.top + (r.height - height) / 2, TOP, innerHeight - height - EDGE);
  return { left: left + scrollX, top: top + scrollY, width, x: r.left - left, y: r.top - top, scale: r.width / width };
}

/**
 * A poster that grows out of its own place on hover and shows play, watchlist and a brief.
 * The grown copy is drawn on <body> because the rows clip whatever leaves them; it starts exactly
 * on the thumbnail, which hides meanwhile, so it reads as one poster. Touch and keyboard go
 * straight to the film page, which has the same actions.
 */
export function FilmHover({ slug, title, brief, art, className, children }: Props) {
  const reduce = useReducedMotion();
  const link = useRef<HTMLAnchorElement>(null);
  const [stage, setStage] = useState<"idle" | "waiting" | "open">("idle");
  const [box, setBox] = useState<Box | null>(null);
  const href = `/movies/${slug}`;

  useEffect(() => {
    if (stage === "idle") return;
    const off = new AbortController();
    const on = { signal: off.signal, passive: true, capture: true };
    const close = () => setStage("idle");

    if (stage === "open") {
      addEventListener("scroll", (e) => e.target !== document && close(), on); // the row moved; the page may scroll, the card goes with it
      addEventListener("resize", close, on);
      addEventListener("pointermove", (e) => !(e.target as Element).closest?.("[data-film-card]") && close(), on);
      addEventListener("keydown", (e) => e.key === "Escape" && close(), on);
      return () => off.abort();
    }

    let timer = 0;
    const wait = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!link.current) return;
        setBox(grow(link.current.getBoundingClientRect()));
        setStage("open");
      }, REST);
    };
    wait();
    addEventListener("scroll", wait, on); // don't grow while the page or row is still moving
    return () => {
      clearTimeout(timer);
      off.abort();
    };
  }, [stage]);

  /** The thumbnail is hidden exactly as long as its grown copy exists. The delay means a slow computer never shows a gap. */
  const standIn = useCallback((card: HTMLDivElement | null) => {
    const thumb = link.current;
    if (!card || !thumb) return;
    thumb.style.transition = "opacity 0s 250ms";
    thumb.style.opacity = "0";
    return () => {
      thumb.style.transition = thumb.style.opacity = "";
    };
  }, []);

  const small = box && (reduce ? { opacity: 0 } : { x: box.x, y: box.y, scale: box.scale });
  const large = reduce ? { opacity: 1 } : { x: 0, y: 0, scale: 1 };

  return (
    <>
      <Link
        ref={link}
        href={href}
        data-edit={`film/${slug}`}
        className={className}
        // Real movement only: a card closed with Escape must not reopen under a still cursor.
        onPointerMove={(e) => e.pointerType === "mouse" && (e.movementX || e.movementY) && setStage((s) => (s === "idle" ? "waiting" : s))}
        onPointerLeave={() => setStage((s) => (s === "waiting" ? "idle" : s))}
      >
        {children}
      </Link>
      {box &&
        createPortal(
          <AnimatePresence>
            {stage === "open" && (
              <motion.div
                data-film-card
                data-edit={`film/${slug}`}
                initial={small!}
                animate={large}
                exit={{ ...small!, pointerEvents: "none" }}
                transition={{ type: "spring", stiffness: 170, damping: 23 }}
                style={{ left: box.left, top: box.top, width: box.width, height: box.width * SHAPE, originX: 0, originY: 0 }}
                className="absolute z-[39]"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0 rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.8)]"
                />
                <div ref={reduce ? undefined : standIn} className="relative h-full overflow-hidden rounded-2xl bg-ink-800 ring-1 ring-white/10">
                  <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0">
                    {art}
                  </Link>
                  <motion.div
                    initial={{ opacity: 0, y: reduce ? 0 : 36 }}
                    animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 150, damping: 21, delay: 0.1 } }}
                    exit={{ opacity: 0, y: reduce ? 0 : 24, transition: { duration: 0.16 } }}
                    className="pointer-events-none absolute inset-x-0 -bottom-10 bg-gradient-to-t from-ink-950 from-65% to-transparent px-4 pb-14 pt-24"
                  >
                    <p className="text-2xl font-extrabold leading-tight tracking-tight">{title}</p>
                    <div className="pointer-events-auto mt-3 flex items-center gap-2.5">
                      <Link href={`${href}#play`} className="press flex h-12 flex-1 items-center justify-center gap-2.5 rounded-xl bg-paper text-base font-bold text-ink-950 hover:bg-white">
                        <Play size={18} fill="currentColor" /> <T>Play</T>
                      </Link>
                      <WatchlistButton slug={slug} className="size-12" />
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm font-medium leading-snug text-paper/85">{brief}</p>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
