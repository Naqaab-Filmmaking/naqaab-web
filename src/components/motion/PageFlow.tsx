"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Page-to-page flow (PRD Changes v1.8). Each route rises out of a soft blur.
 * transitionEnd clears transform and filter: either one left on an ancestor would turn
 * `position: fixed` children (booking bar, sticky search) into children of this box.
 */
export function PageFlow({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22, filter: "blur(8px)" }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none", transform: "none" } }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
