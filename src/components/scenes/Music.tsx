"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { assets } from "@/content/assets";
import { music } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VideoModal } from "@/components/VideoModal";

export function Music() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState<{ videoId: string; title: string } | null>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.fromTo(
        cardRefs.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 60%",
            toggleActions: "play none none reverse",
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="scene-music"
      ref={sectionRef}
      className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center gap-10 px-5 py-24 sm:px-10"
    >
      <SectionHeading eyebrow={music.eyebrow} align="center">
        {music.heading}
      </SectionHeading>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {music.videos.map((video, i) => {
          const registryThumb = assets.music.videoThumbs[i];
          const available = Boolean(video.videoId);
          // Prefer YouTube's own thumbnail whenever a real video ID is set —
          // the registry placeholder is just a fallback until a dedicated
          // thumbnail asset is provided.
          const thumb = video.videoId
            ? { src: `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`, alt: video.title, focalPoint: "50% 50%" }
            : registryThumb;
          return (
            <div
              key={video.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
            >
              <button
                type="button"
                disabled={!available}
                onClick={() => available && setActive({ videoId: video.videoId as string, title: video.title })}
                className="focus-ring group relative block w-full overflow-hidden rounded-sm text-left disabled:cursor-not-allowed"
                aria-label={available ? `Play ${video.title}` : `${video.title} — coming soon`}
              >
                <div className="relative aspect-video w-full">
                  <Image
                    src={thumb.src}
                    alt={thumb.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`object-cover transition-transform duration-500 ${available ? "group-hover:scale-105" : "opacity-60 grayscale"}`}
                    style={{ objectPosition: thumb.focalPoint }}
                  />
                  <div className="absolute inset-0 bg-void/25" />
                  {available ? (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory/90 text-void transition-transform duration-300 group-hover:scale-110">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="rounded-full border border-ivory/40 px-3 py-1 text-xs uppercase tracking-wide text-ivory">
                        Coming soon
                      </span>
                    </span>
                  )}
                </div>
              </button>
              <p className="mt-3 font-display text-lg text-ivory">{video.title}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
        {music.streaming.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noreferrer noopener"
            className="focus-ring text-eyebrow uppercase text-ivory-dim hover:text-gold-bright"
          >
            {s.label}
          </a>
        ))}
      </div>

      <VideoModal
        videoId={active?.videoId ?? null}
        title={active?.title ?? null}
        onClose={() => setActive(null)}
      />
    </section>
  );
}
