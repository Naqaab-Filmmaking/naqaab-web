"use client";

import { ChevronsRight, Loader2, Scissors } from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { T } from "@/components/T";
import { useReduceMotion } from "@/lib/useReduceMotion";

const RIP = 0.45; // how far (share of the stub's width) to pull before it tears off
const FRAY = 7; // px: how far the torn edge wanders either side of the perforation

/**
 * A torn edge, as two matching clip-paths: the stub keeps the left side of the tear line, the
 * ticket the right side, so the two ragged edges would fit back together like real paper.
 * The kept part reaches FRAY px under the stub, which is where its ragged edge lives.
 */
function tearLine() {
  const rows = 15;
  const at = Array.from({ length: rows + 1 }, (_, i) => ({
    y: (i / rows) * 100,
    x: Math.round((i % 2 ? 0.55 : 0.25) * FRAY + Math.random() * 0.45 * FRAY), // zig-zag with a little chance in it
  }));
  const stub = `polygon(${at.map((p) => `${p.x}px ${p.y}%`).join(", ")}, 100% 100%, 100% 0%)`;
  const kept = `polygon(0% 0%, ${at.map((p) => `calc(100% - ${FRAY - p.x}px) ${p.y}%`).join(", ")}, 0% 100%)`;
  return { stub, kept };
}

/**
 * The last step of registering: pull the stub off the ticket. It follows the finger and bends
 * while you drag; a short pull springs back, a full one rips it along a ragged edge and it falls
 * away. `onTorn` runs only after it has gone, so the ticket never cuts the tear short. If saving
 * fails the stub comes back whole. A tap or Enter tears it too, for keyboards and screen readers.
 */
export function TearStub({ price, onTear, onTorn }: { price?: string; onTear: () => Promise<boolean>; onTorn: () => void }) {
  const reduce = useReduceMotion();
  const stub = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [0, 260, 620], [0, 9, 26]); // bends as it gives, then tumbles
  const hint = useTransform(x, [0, 70], [1, 0]);
  const [busy, setBusy] = useState(false);
  const [edge, setEdge] = useState<ReturnType<typeof tearLine> | null>(null);

  const spring = { type: "spring", stiffness: 420, damping: 30 } as const;
  const back = () => Promise.all([animate(x, 0, spring), animate(y, 0, spring)]);

  async function tear() {
    if (busy) return;
    setBusy(true);
    setEdge(tearLine());
    const width = stub.current?.offsetWidth ?? 240;
    const saving = onTear();
    if (!reduce) {
      // A small jolt as the fibres give, then off to the side and down.
      await animate(x, Math.max(x.get(), 0) + 14, { duration: 0.09, ease: "easeOut" });
      await Promise.all([
        animate(x, width * 1.6, { type: "spring", stiffness: 90, damping: 16 }),
        animate(y, 140, { duration: 0.7, ease: [0.5, 0, 0.85, 0.3], delay: 0.05 }),
      ]);
    }
    const ok = await saving;
    if (ok) return onTorn();
    setEdge(null); // it didn't count: the stub comes back in one piece
    await back();
    setBusy(false);
  }

  return (
    <div className="relative flex h-[68px] select-none items-stretch text-ink-950">
      {/* The part you keep. It runs FRAY px under the stub, where its torn edge will be. */}
      <div
        className="relative z-0 -mr-[7px] flex shrink-0 flex-col justify-center overflow-hidden rounded-l-2xl bg-paper pl-4 pr-[23px]"
        style={{ clipPath: edge?.kept }}
      >
        {/* Its half of the notches cut at the perforation */}
        <span aria-hidden className="absolute -top-2.5 right-[7px] size-5 translate-x-1/2 rounded-full bg-ink-850" />
        <span aria-hidden className="absolute -bottom-2.5 right-[7px] size-5 translate-x-1/2 rounded-full bg-ink-850" />
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-600"><T>Admit one</T></p>
        <p className="text-lg font-black leading-tight">{price ?? "Free"}</p>
      </div>
      {busy && (
        <p className="absolute inset-y-0 right-0 flex w-[62%] items-center justify-center gap-2 text-sm font-bold text-ink-300" role="status">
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
        style={{ x, y, rotate, transformOrigin: "0% 0%", clipPath: edge?.stub }}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={() => {
          const width = stub.current?.offsetWidth ?? 240;
          if (x.get() > width * RIP) tear();
          else back();
          setTimeout(() => (dragged.current = false));
        }}
        onClick={() => !dragged.current && tear()}
        className="relative z-[1] flex flex-1 cursor-grab overflow-hidden touch-pan-y items-center justify-center gap-2 rounded-r-2xl bg-gold font-black text-ink-950 shadow-[0_10px_30px_-12px_rgba(226,182,95,0.8)] active:cursor-grabbing"
      >
        {/* The stub's half of the notches, which leave with it, and the perforation, gone once torn */}
        <span aria-hidden className="absolute -left-2.5 -top-2.5 size-5 rounded-full bg-ink-850" />
        <span aria-hidden className="absolute -bottom-2.5 -left-2.5 size-5 rounded-full bg-ink-850" />
        <span aria-hidden className={`absolute inset-y-2 left-0 border-l-2 border-dashed border-ink-950/35 transition-opacity duration-150 ${edge ? "opacity-0" : ""}`} />
        <Scissors size={17} className="-scale-x-100" />
        <T>Tear to register</T>
        <motion.span style={{ opacity: hint }} className="inline-flex">
          <ChevronsRight size={18} className={reduce ? "" : "tear-hint"} />
        </motion.span>
      </motion.button>
    </div>
  );
}
