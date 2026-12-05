"use client";

import { ChevronsRight, Loader2, Scissors } from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { T } from "@/components/T";
import { useReduceMotion } from "@/lib/useReduceMotion";

const RIP = 0.45; // how far (share of the stub's width) to pull before it tears off

/**
 * The last step of registering: pull the stub off the ticket. It hangs on at the perforation
 * while you drag, tilts as the paper gives, and tears away once pulled far enough; if saving
 * fails it springs back so you can try again. A tap or Enter tears it too, for keyboards,
 * screen readers and anyone who would rather not drag.
 */
export function TearStub({ price, onTear }: { price?: string; onTear: () => Promise<boolean> }) {
  const reduce = useReduceMotion();
  const stub = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [0, 260], [0, 9]); // the paper bends as it gives
  const hint = useTransform(x, [0, 70], [1, 0]);
  const [busy, setBusy] = useState(false);

  const back = () => Promise.all([animate(x, 0, { type: "spring", stiffness: 420, damping: 30 }), animate(y, 0, { type: "spring", stiffness: 420, damping: 30 })]);

  async function tear() {
    if (busy) return;
    setBusy(true);
    const width = stub.current?.offsetWidth ?? 240;
    // Rip and fall while the registration saves; the ticket replaces this view on success.
    const fly = reduce
      ? Promise.resolve()
      : Promise.all([
          animate(x, width * 1.25, { type: "spring", stiffness: 140, damping: 20 }),
          animate(y, 90, { duration: 0.55, ease: [0.55, 0, 0.8, 0.2], delay: 0.06 }),
        ]);
    const [ok] = await Promise.all([onTear(), fly]);
    if (!ok) {
      await back();
      setBusy(false);
    }
  }

  return (
    <div className="relative flex h-[68px] select-none items-stretch rounded-2xl bg-paper text-ink-950">
      {/* The part you keep */}
      <div className="flex shrink-0 flex-col justify-center px-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-600"><T>Admit one</T></p>
        <p className="text-lg font-black leading-tight">{price ?? "Free"}</p>
      </div>
      {/* Perforation, with notches cut from both edges */}
      <span aria-hidden className="relative w-0 border-l-2 border-dashed border-ink-950/30">
        <span className="absolute -top-2.5 left-1/2 size-5 -translate-x-1/2 rounded-full bg-ink-850" />
        <span className="absolute -bottom-2.5 left-1/2 size-5 -translate-x-1/2 rounded-full bg-ink-850" />
      </span>
      {busy && (
        <p className="absolute inset-y-0 right-0 flex w-[62%] items-center justify-center gap-2 text-sm font-bold text-ink-950/70" role="status">
          <Loader2 size={16} className="animate-spin" /> <T>Registering…</T>
        </p>
      )}
      <motion.button
        ref={stub}
        type="button"
        aria-label="Tear the stub to confirm your registration"
        disabled={busy}
        drag={busy ? false : "x"}
        dragConstraints={{ left: 0, right: 640 }}
        dragElastic={0}
        dragMomentum={false}
        style={{ x, y, rotate, transformOrigin: "0% 0%" }}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={() => {
          const width = stub.current?.offsetWidth ?? 240;
          if (x.get() > width * RIP) tear();
          else back();
          setTimeout(() => (dragged.current = false));
        }}
        onClick={() => !dragged.current && tear()}
        className="relative z-[1] flex flex-1 cursor-grab touch-pan-y items-center justify-center gap-2 rounded-r-2xl bg-gold font-black text-ink-950 shadow-[0_10px_30px_-12px_rgba(226,182,95,0.8)] active:cursor-grabbing"
      >
        <Scissors size={17} className="-scale-x-100" />
        <T>Tear to register</T>
        <motion.span style={{ opacity: hint }} className="inline-flex">
          <ChevronsRight size={18} className={reduce ? "" : "tear-hint"} />
        </motion.span>
      </motion.button>
    </div>
  );
}
