"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ensureGsapRegistered, gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useIsMobile } from "@/lib/useIsMobile";
import { scenes, TINT_GRADIENTS } from "@/content/scenes";
import { assets } from "@/content/assets";

ensureGsapRegistered();

/**
 * Fixed full-viewport background layer stack (US-005). One layer per
 * storyboard chapter; a ScrollTrigger per layer maps the chapter section's
 * scroll progress to a triangle wave (0 at the edges, 1 mid-section) so
 * neighbouring layers crossfade naturally as the visitor scrolls through.
 * transform/opacity only — no layout thrash.
 *
 * On mobile (US-016) and under reduced motion, the whole scrub/parallax
 * stack is swapped for a single plain opacity crossfade — no scale, no
 * translate — driven by IntersectionObserver instead of ScrollTrigger.
 */
export function SceneCanvas() {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const simplified = reducedMotion || isMobile;

  useGSAP(
    () => {
      if (simplified) return; // static crossfade handled entirely by CSS below

      const triggers = scenes.map((scene, i) => {
        const layer = layerRefs.current[i];
        const section = document.getElementById(`scene-${scene.id}`);
        if (!layer || !section) return null;

        gsap.set(layer, { opacity: i === 0 ? 1 : 0, willChange: "transform, opacity" });

        return ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            const triangle = 1 - Math.abs(p - 0.5) * 2;
            gsap.set(layer, {
              opacity: Math.max(0, triangle),
              scale: 1.08 - triangle * 0.08,
              yPercent: (p - 0.5) * scene.parallaxDepth * 40,
            });
          },
        });
      });

      return () => triggers.forEach((t) => t?.kill());
    },
    { scope: rootRef, dependencies: [simplified] },
  );

  // Simplified path (mobile or reduced-motion): no scrub, no parallax —
  // just a plain opacity crossfade to whichever chapter's section is
  // centered in the viewport.
  useEffect(() => {
    if (!simplified) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute("data-observe-id");
          const index = scenes.findIndex((s) => s.id === id);
          const layer = layerRefs.current[index];
          if (!layer) continue;
          layer.classList.toggle("opacity-100", entry.isIntersecting);
          layer.classList.toggle("opacity-0", !entry.isIntersecting);
        }
      },
      { threshold: 0, rootMargin: "-50% 0px -50% 0px" },
    );

    const sections = scenes
      .map((scene) => document.getElementById(`scene-${scene.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    sections.forEach((section, i) => {
      section.setAttribute("data-observe-id", scenes[i].id);
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, [simplified]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      {scenes.map((scene, i) => {
        const asset = scene.backgroundAssetIndex === null
          ? assets.hero.bgTexture
          : assets.scene.transitions[scene.backgroundAssetIndex];
        return (
          <div
            key={scene.id}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            className={
              simplified
                ? `absolute inset-0 transition-opacity duration-700 ease-out ${i === 0 ? "opacity-100" : "opacity-0"}`
                : "absolute inset-0"
            }
            data-scene-layer={scene.id}
            style={simplified ? undefined : { opacity: i === 0 ? 1 : 0 }}
          >
            <Image
              src={asset.src}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: asset.focalPoint }}
            />
            <div className="absolute inset-0" style={{ background: TINT_GRADIENTS[scene.tint] }} />
          </div>
        );
      })}
    </div>
  );
}
