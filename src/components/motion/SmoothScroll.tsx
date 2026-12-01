"use client";

import Lenis from "lenis";
import { useEffect } from "react";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Siena-style smooth scrolling. Off when the visitor prefers reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Slightly softer glide than v1.0 (lerp 0.09 → 0.075) for a more fluid feel.
    const lenis = new Lenis({ autoRaf: true, lerp: 0.075, wheelMultiplier: 0.95, anchors: { offset: -88 } });
    window.__lenis = lenis;
    return () => {
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
  return null;
}

/** Scroll to a home section by id, smoothly when Lenis is running. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: id === "hero" ? -200 : -88 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}
