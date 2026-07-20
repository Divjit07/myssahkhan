"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { stage } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Stage() {
  const sectionRef = useRef<HTMLElement>(null);
  const artistRefs = useRef<Array<HTMLLIElement | null>>([]);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;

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
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="scene-stage"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] flex-col justify-center gap-14 overflow-hidden px-5 py-24 sm:px-10"
    >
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
