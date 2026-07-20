"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useIsMobile } from "@/lib/useIsMobile";
import { assets } from "@/content/assets";
import { stage } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";

const PERFORMANCE_LAYERS = [
  { asset: assets.stage.performance01, depth: 0.12, className: "left-[-10%] top-[8%] w-[55%] sm:w-[42%]" },
  { asset: assets.stage.performance02, depth: 0.22, className: "right-[-8%] top-[-4%] w-[50%] sm:w-[38%]" },
  { asset: assets.stage.performance03, depth: 0.16, className: "left-[18%] bottom-[-6%] w-[48%] sm:w-[34%]" },
];

export function Stage() {
  const sectionRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const artistRefs = useRef<Array<HTMLLIElement | null>>([]);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  // Photo-collage parallax is decorative background weight — cut it on
  // mobile (US-016) even when the visitor hasn't asked for reduced motion.
  const simplifyParallax = reducedMotion || isMobile;

  useGSAP(
    () => {
      let trigger: ScrollTrigger | undefined;
      if (!simplifyParallax) {
        trigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            layerRefs.current.forEach((el, i) => {
              const depth = PERFORMANCE_LAYERS[i]?.depth ?? 0.15;
              gsap.set(el, { yPercent: (self.progress - 0.5) * depth * 60 });
            });
          },
        });
      }

      if (!reducedMotion) {
        gsap.fromTo(
          artistRefs.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.06,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 55%",
              toggleActions: "play none none reverse",
            },
          },
        );
      }

      return () => trigger?.kill();
    },
    { scope: sectionRef, dependencies: [reducedMotion, simplifyParallax] },
  );

  return (
    <section
      id="scene-stage"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] flex-col justify-center gap-14 overflow-hidden px-5 py-24 sm:px-10"
    >
      <div className="pointer-events-none absolute inset-0 opacity-70">
        {PERFORMANCE_LAYERS.map((layer, i) => (
          <div
            key={layer.asset.id}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            className={`absolute aspect-video overflow-hidden rounded-sm shadow-2xl ${layer.className}`}
          >
            <Image
              src={layer.asset.src}
              alt={layer.asset.alt}
              fill
              sizes="50vw"
              className="object-cover"
              style={{ objectPosition: layer.asset.focalPoint }}
            />
          </div>
        ))}
      </div>

      <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-10 rounded-lg bg-void/40 p-6 backdrop-blur-sm sm:p-10">
        <SectionHeading eyebrow={stage.eyebrow} align="center">
          {stage.heading}
        </SectionHeading>

        <div className="grid gap-6 sm:grid-cols-3">
          {stage.highlights.map((h) => (
            <div key={h.label} className="rounded-sm border border-ivory/10 p-5 text-center">
              <p className="font-display text-xl text-gold-bright">{h.label}</p>
              <p className="mt-2 text-sm text-ivory-dim">{h.detail}</p>
            </div>
          ))}
        </div>

        <ul className="flex flex-wrap justify-center gap-3">
          {stage.artists.map((artist, i) => (
            <li
              key={artist}
              ref={(el) => {
                artistRefs.current[i] = el;
              }}
              className="rounded-full border border-ivory/20 px-4 py-2 text-sm text-ivory-dim"
            >
              {artist}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
