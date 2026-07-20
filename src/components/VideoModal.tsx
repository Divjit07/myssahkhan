"use client";

import { useEffect, useRef } from "react";

/**
 * Click-to-load YouTube player in a focus-trapped modal (US-010, FR-9).
 * The iframe only exists once `videoId` is set — never on initial page load.
 */
export function VideoModal({
  videoId,
  title,
  onClose,
}: {
  videoId: string | null;
  title: string | null;
  onClose: () => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!videoId) return;
    document.documentElement.classList.add("overflow-hidden");
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [videoId, onClose]);

  if (!videoId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Video player"}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-void/95 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close video"
        className="focus-ring absolute right-5 top-5 flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ivory/25 text-ivory hover:border-gold sm:right-8 sm:top-8"
      >
        <span className="text-xl leading-none">&times;</span>
      </button>

      <div
        className="aspect-video w-full max-w-4xl overflow-hidden rounded-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <iframe
          className="h-full w-full"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title ?? "Myssah performance video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
