"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { assets } from "@/content/assets";
import { story } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Story() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const portrait01Ref = useRef<HTMLDivElement>(null);
  const portrait02Ref = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) {
        gsap.set(portrait02Ref.current, { opacity: 0 });
        beatRefs.current.forEach((el, i) => gsap.set(el, { opacity: i === 0 ? 1 : 0.35 }));
        return;
      }

      const trigger = ScrollTrigger.create({
        trigger: pinRef.current,
        start: "top top",
        end: "+=120%",
        scrub: true,
        pin: true,
        pinSpacing: true,
        onUpdate: (self) => {
          const p = self.progress;
          gsap.set(portrait02Ref.current, { opacity: gsap.utils.clamp(0, 1, (p - 0.35) * 3) });

          // Each paragraph peaks at the center of its scroll segment and
          // fades to a dim (not zero) baseline outside it — a readable
          // triangular crossfade rather than a hard cut.
          const beatCount = beatRefs.current.length;
          const halfWidth = 0.5 / beatCount + 0.08;
          beatRefs.current.forEach((el, i) => {
            const center = (i + 0.5) / beatCount;
            const t = gsap.utils.clamp(0, 1, 1 - Math.abs(p - center) / halfWidth);
            gsap.set(el, { opacity: 0.25 + t * 0.75 });
          });
        },
      });

      return () => trigger.kill();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section id="scene-story" ref={sectionRef} className="relative z-10">
      <div
        ref={pinRef}
        className="flex min-h-[100svh] flex-col justify-center gap-10 px-5 py-24 sm:px-10 lg:flex-row lg:items-center lg:gap-16"
      >
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm shrink-0 overflow-hidden rounded-sm lg:mx-0">
          <div ref={portrait01Ref} className="absolute inset-0">
            <Image
              src={assets.story.portrait01.src}
              alt={assets.story.portrait01.alt}
              fill
              sizes="(max-width: 1024px) 90vw, 420px"
              className="object-cover"
              style={{ objectPosition: assets.story.portrait01.focalPoint }}
            />
          </div>
          <div ref={portrait02Ref} className="absolute inset-0 opacity-0">
            <Image
              src={assets.story.portrait02.src}
              alt={assets.story.portrait02.alt}
              fill
              sizes="(max-width: 1024px) 90vw, 420px"
              className="object-cover"
              style={{ objectPosition: assets.story.portrait02.focalPoint }}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <SectionHeading eyebrow={story.eyebrow}>{story.heading}</SectionHeading>

          <div className="flex flex-col gap-4">
            {story.paragraphs.map((paragraph, i) => (
              <p
                key={i}
                ref={(el) => {
                  beatRefs.current[i] = el;
                }}
                className="max-w-xl text-base text-ivory-dim sm:text-lg"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <CountriesMarquee countries={story.countries} />
        </div>
      </div>
    </section>
  );
}

function CountriesMarquee({ countries }: { countries: string[] }) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return (
      <ul className="flex flex-wrap gap-x-3 gap-y-2 pt-4 text-eyebrow uppercase text-ivory-dim">
        {countries.map((c) => (
          <li key={c} className="after:ml-3 after:content-['·'] last:after:content-none">
            {c}
          </li>
        ))}
      </ul>
    );
  }

  const doubled = [...countries, ...countries];
  return (
    <div className="no-scrollbar mt-2 overflow-hidden pt-4">
      <div className="flex w-max animate-marquee gap-3 whitespace-nowrap">
        {doubled.map((c, i) => (
          <span key={`${c}-${i}`} className="text-eyebrow uppercase text-ivory-dim">
            {c}
            <span className="ml-3 text-gold/60">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
