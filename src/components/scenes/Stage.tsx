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
            className={`absolute aspect-video overflow-hidden ${layer.className}`}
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

      <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-14 border border-ivory/10 bg-void/60 px-6 py-12 backdrop-blur-md sm:px-14 sm:py-16">
        <SectionHeading eyebrow={stage.eyebrow} align="center">
          {stage.heading}
        </SectionHeading>

        <div className="grid divide-y divide-ivory/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stage.highlights.map((h) => (
            <div key={h.label} className="flex flex-col items-center gap-2 px-6 py-6 text-center first:pt-0 sm:py-0">
              <p className="font-display text-lg text-ivory">{h.label}</p>
              <p className="text-xs tracking-wide text-ivory-dim">{h.detail}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-4 border-t border-ivory/10 pt-10">
          <span className="text-eyebrow uppercase text-ivory-dim/70">Shared the stage with</span>
          <ul className="flex flex-wrap justify-center gap-x-3 gap-y-2 text-center">
            {stage.artists.map((artist, i) => (
              <li
                key={artist}
                ref={(el) => {
                  artistRefs.current[i] = el;
                }}
                className="text-sm tracking-wide text-ivory after:ml-3 after:text-ivory-dim/40 after:content-['·'] last:after:content-none"
              >
                {artist}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
