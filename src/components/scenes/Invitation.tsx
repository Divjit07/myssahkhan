"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { invitation, site } from "@/content/copy";
import { CTAButton } from "@/components/ui/CTAButton";
import { Eyebrow } from "@/components/ui/Eyebrow";

export function Invitation() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-invite-reveal]",
        { opacity: 0, y: reducedMotion ? 0 : 24 },
        {
          opacity: 1,
          y: 0,
          duration: reducedMotion ? 0.01 : 0.8,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 65%",
            toggleActions: "play none none reverse",
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      id="scene-invitation"
      ref={sectionRef}
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center gap-6 px-5 py-24 text-center sm:px-10"
    >
      <div data-invite-reveal>
        <Eyebrow>{invitation.eyebrow}</Eyebrow>
      </div>
      <h2 data-invite-reveal className="font-display text-display-xl font-bold tracking-tight text-ivory">
        {invitation.heading}
      </h2>
      <p data-invite-reveal className="max-w-xl font-display text-lg italic text-ivory-dim">
        {invitation.statement}
      </p>
      <div data-invite-reveal className="pt-2">
        <CTAButton href="/booking">{invitation.cta}</CTAButton>
      </div>
      <div data-invite-reveal className="flex flex-col items-center gap-1 pt-6 text-ivory-dim sm:flex-row sm:gap-4">
        <a href={site.phoneHref} className="focus-ring hover:text-gold-bright">
          {site.phone}
        </a>
        <span className="hidden sm:inline">·</span>
        <a href={site.emailHref} className="focus-ring hover:text-gold-bright">
          {site.email}
        </a>
      </div>
    </section>
  );
}
