"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";

const SESSION_KEY = "myssah-visited";
const HARD_CAP_MS = 2500;

function subscribeNever() {
  return () => {};
}
function getVisitedSnapshot() {
  return sessionStorage.getItem(SESSION_KEY) === "1";
}
function getVisitedServerSnapshot() {
  return false;
}

/**
 * Branded preloader (US-006): wordmark + progress, curtain-rise exit,
 * skipped entirely on repeat visits within the session.
 */
export function Preloader() {
  // SSR-safe "have we shown this already this session" read — server
  // snapshot is always `false` so the preloader never flashes on the
  // server, then resolves to the real answer on the client.
  const alreadyVisited = useSyncExternalStore(subscribeNever, getVisitedSnapshot, getVisitedServerSnapshot);
  const [dismissed, setDismissed] = useState(false);
  const [progress, setProgress] = useState(0);
  const leftPanel = useRef<HTMLDivElement>(null);
  const rightPanel = useRef<HTMLDivElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const exit = useCallback(() => {
    sessionStorage.setItem(SESSION_KEY, "1");

    if (reducedMotion) {
      document.documentElement.classList.remove("overflow-hidden");
      setDismissed(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.classList.remove("overflow-hidden");
        setDismissed(true);
      },
    });
    tl.to(wordmark.current, { opacity: 0, duration: 0.35, ease: "power2.out" })
      .to(leftPanel.current, { xPercent: -100, duration: 0.9, ease: "cubic-bezier(0.65,0,0.15,1)" }, "-=0.1")
      .to(rightPanel.current, { xPercent: 100, duration: 0.9, ease: "cubic-bezier(0.65,0,0.15,1)" }, "<");
  }, [reducedMotion]);

  useEffect(() => {
    if (alreadyVisited) return;
    document.documentElement.classList.add("overflow-hidden");

    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const elapsed = performance.now() - start;
      setProgress(Math.min(100, (elapsed / HARD_CAP_MS) * 100));
      if (elapsed < HARD_CAP_MS) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);

    const finish = () => {
      cancelAnimationFrame(raf);
      setProgress(100);
      window.clearTimeout(hardCap);
      exit();
    };

    const hardCap = window.setTimeout(finish, HARD_CAP_MS);
    if (document.readyState === "complete") {
      window.setTimeout(finish, 300);
    } else {
      window.addEventListener("load", finish, { once: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hardCap);
      window.removeEventListener("load", finish);
    };
  }, [alreadyVisited, exit]);

  if (alreadyVisited || dismissed) return null;

  return (
    <div className="fixed inset-0 z-[100] flex" role="status" aria-label="Loading Myssah">
      <div ref={leftPanel} className="h-full w-1/2 bg-void" />
      <div ref={rightPanel} className="h-full w-1/2 bg-void" />
      <div
        ref={wordmark}
        className="absolute inset-0 flex flex-col items-center justify-center gap-6"
      >
        <span className="font-display text-4xl tracking-[0.2em] text-ivory">MYSSAH</span>
        <div className="h-px w-40 overflow-hidden bg-ivory/15">
          <div
            className="h-full bg-gold transition-[width] duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
