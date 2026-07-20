"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";

interface SmoothScrollContextValue {
  scrollTo: (target: string | HTMLElement, offset?: number) => void;
}

function fallbackScrollTo(target: string | HTMLElement) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior: "smooth" });
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: fallbackScrollTo,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/**
 * App-wide Lenis instance synced to GSAP's ticker/ScrollTrigger (US-004).
 * Falls back to native scroll entirely when the visitor prefers reduced
 * motion.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapRegistered();

    if (reducedMotion) {
      // Native scroll — no Lenis instance while reduced motion is on.
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    // ScrollTrigger needs to recalc against Lenis-driven scroll positions.
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const contextValue: SmoothScrollContextValue = {
    scrollTo: (target, offset = 0) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, { offset, duration: 1.2 });
        return;
      }
      const el = typeof target === "string" ? document.querySelector(target) : target;
      if (el instanceof HTMLElement) {
        const y = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    },
  };

  return <SmoothScrollContext.Provider value={contextValue}>{children}</SmoothScrollContext.Provider>;
}
