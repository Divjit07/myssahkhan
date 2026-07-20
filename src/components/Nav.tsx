"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { scenes } from "@/content/scenes";
import { useSmoothScroll } from "@/lib/smooth-scroll";
import { useScrollSpy } from "@/lib/useScrollSpy";
import { CTAButton } from "@/components/ui/CTAButton";

/**
 * Fixed minimal header (US-015): wordmark + "Book Myssah" CTA, hides on
 * scroll down / reveals on scroll up. Menu button opens a fullscreen,
 * focus-trapped overlay with anchor links to every chapter + /booking.
 */
export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const { scrollTo } = useSmoothScroll();
  const activeId = useScrollSpy();
  const overlayRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Hide on scroll down, reveal on scroll up.
  useEffect(() => {
    lastY.current = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const goingDown = y > lastY.current + 4;
        const goingUp = y < lastY.current - 4;
        if (y < 80) setHidden(false);
        else if (goingDown) setHidden(true);
        else if (goingUp) setHidden(false);
        lastY.current = y;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock scroll + focus trap while the overlay is open.
  useEffect(() => {
    if (!menuOpen) return;
    document.documentElement.classList.add("overflow-hidden");

    const firstLink = overlayRef.current?.querySelector<HTMLElement>("a, button");
    firstLink?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (e.key !== "Tab" || !overlayRef.current) return;
      const focusables = overlayRef.current.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])",
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const menuButton = menuButtonRef.current;
    return () => {
      document.documentElement.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", onKeyDown);
      menuButton?.focus();
    };
  }, [menuOpen]);

  function handleAnchorClick(id: string) {
    setMenuOpen(false);
    if (isHome) {
      scrollTo(`#scene-${id}`);
    } else {
      window.location.assign(`/#scene-${id}`);
    }
  }

  return (
    <>
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 transition-transform duration-500 ease-out sm:px-8",
          "bg-gradient-to-b from-void/70 to-transparent",
          hidden && !menuOpen ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <Link
          href="/"
          className="focus-ring font-display text-lg tracking-[0.15em] text-ivory hover:text-gold-bright"
        >
          MYSSAH
        </Link>

        <div className="flex items-center gap-3">
          <CTAButton href="/booking" variant="solid" className="hidden sm:inline-flex">
            Book Myssah
          </CTAButton>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            aria-label="Open menu"
            className="focus-ring flex min-h-11 min-w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-ivory/25 px-3 py-2 text-ivory hover:border-gold"
          >
            <span className="block h-px w-5 bg-current" />
            <span className="block h-px w-5 bg-current" />
          </button>
        </div>
      </header>

      <div
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={clsx(
          "fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-void/98 backdrop-blur-sm transition-opacity duration-400 ease-out",
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
          className="focus-ring absolute right-5 top-5 flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory hover:border-gold sm:right-8 sm:top-8"
        >
          <span className="text-xl leading-none">&times;</span>
        </button>

        <nav className="flex flex-col items-center gap-5">
          {scenes.map((scene) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => handleAnchorClick(scene.id)}
              className={clsx(
                "focus-ring font-display text-display-md transition-colors",
                activeId === scene.id && isHome ? "text-gold-bright" : "text-ivory hover:text-gold-bright",
              )}
            >
              {scene.navLabel}
            </button>
          ))}
          <Link
            href="/booking"
            onClick={() => setMenuOpen(false)}
            className="focus-ring font-display text-display-md text-ivory hover:text-gold-bright"
          >
            Booking
          </Link>
        </nav>
      </div>
    </>
  );
}
