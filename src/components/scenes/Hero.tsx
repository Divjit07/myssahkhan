"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { assets } from "@/content/assets";
import { hero } from "@/content/copy";
import { CTAButton } from "@/components/ui/CTAButton";
import { Eyebrow } from "@/components/ui/Eyebrow";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const asset = assets.hero.portrait;

  useGSAP(
    () => {
      // Masked entrance reveal on load.
      const tl = gsap.timeline({ delay: reducedMotion ? 0 : 0.15 });
      tl.fromTo(
        "[data-hero-reveal]",
        { yPercent: reducedMotion ? 0 : 115, opacity: reducedMotion ? 1 : 0 },
        { yPercent: 0, opacity: 1, duration: reducedMotion ? 0.01 : 0.9, ease: "power4.out", stagger: 0.08 },
      );

      if (reducedMotion) return;

      // Subtle parallax as the hero scrolls out.
      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          gsap.set(portraitRef.current, { yPercent: self.progress * 12, scale: 1 + self.progress * 0.04 });
          gsap.set(headlineRef.current, { yPercent: self.progress * -18, opacity: 1 - self.progress * 0.6 });
        },
      });

      return () => trigger.kill();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="scene-hero"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] items-end overflow-hidden px-5 pb-20 sm:px-10 sm:pb-24"
    >
      <div ref={portraitRef} className="absolute inset-0 -z-10">
        <Image
          src={asset.src}
          alt={asset.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: asset.focalPoint }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-transparent" />
      </div>

      <div className="relative flex w-full max-w-4xl flex-col gap-5">
        <div className="overflow-hidden">
          <Eyebrow data-hero-reveal className="block">
            {hero.eyebrow}
          </Eyebrow>
        </div>
        <div className="overflow-hidden">
          <h1
            ref={headlineRef}
            data-hero-reveal
            className="font-display text-display-xl font-bold tracking-tight text-ivory"
          >
            {hero.headline}
          </h1>
        </div>
        <div className="overflow-hidden">
          <p data-hero-reveal className="max-w-xl font-display text-lg italic text-ivory-dim sm:text-xl">
            {hero.statement}
          </p>
        </div>
        <div className="overflow-hidden pt-2">
          <div data-hero-reveal>
            <CTAButton href="/booking">{hero.cta}</CTAButton>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ivory-dim sm:flex">
        <span className="text-eyebrow uppercase">Scroll</span>
        <span className="h-10 w-px animate-pulse bg-ivory-dim/50" />
      </div>
    </section>
  );
}
