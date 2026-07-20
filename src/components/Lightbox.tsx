"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { AssetSlot } from "@/content/assets";

/**
 * Fullscreen lightbox (US-011): keyboard (←/→/ESC), swipe on touch,
 * focus-trapped while open.
 */
export function Lightbox({
  items,
  index,
  onClose,
  onNavigate,
}: {
  items: AssetSlot[];
  index: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);

  const open = index !== null;
  const current = open ? items[index!] : null;

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("overflow-hidden");
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate(((index ?? 0) + 1) % items.length);
      if (e.key === "ArrowLeft") onNavigate(((index ?? 0) - 1 + items.length) % items.length);
      if (e.key === "Tab" && closeBtnRef.current) {
        e.preventDefault();
        closeBtnRef.current.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, index, items.length, onClose, onNavigate]);

  if (!open || !current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.alt}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-void/97 p-4 backdrop-blur-sm"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(delta) > 50) {
          onNavigate(delta < 0 ? (index! + 1) % items.length : (index! - 1 + items.length) % items.length);
        }
        touchStartX.current = null;
      }}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="focus-ring absolute right-5 top-5 flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory hover:border-gold sm:right-8 sm:top-8"
      >
        <span className="text-xl leading-none">&times;</span>
      </button>

      <button
        type="button"
        aria-label="Previous photo"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((index! - 1 + items.length) % items.length);
        }}
        className="focus-ring absolute left-2 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 text-ivory hover:border-gold sm:left-6"
      >
        &larr;
      </button>
      <button
        type="button"
        aria-label="Next photo"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((index! + 1) % items.length);
        }}
        className="focus-ring absolute right-2 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 text-ivory hover:border-gold sm:right-6"
      >
        &rarr;
      </button>

      <div
        className="relative max-h-[85vh] w-full max-w-3xl"
        style={{ aspectRatio: `${current.width} / ${current.height}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <Image src={current.src} alt={current.alt} fill sizes="90vw" className="object-contain" />
      </div>
    </div>
  );
}
