"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useIsMobile } from "@/lib/useIsMobile";
import { assets, type AssetSlot } from "@/content/assets";
import { gallery } from "@/content/copy";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Lightbox } from "@/components/Lightbox";

const COLUMN_DEPTHS = [0.06, -0.08, 0.1];

function splitIntoColumns(items: AssetSlot[], columnCount: number) {
  const columns: AssetSlot[][] = Array.from({ length: columnCount }, () => []);
  items.forEach((item, i) => columns[i % columnCount].push(item));
  return columns;
}

export function Lens() {
  const sectionRef = useRef<HTMLElement>(null);
  const columnRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Two columns on mobile keeps thumbnails legible at 375px; the column
  // parallax stack (a "heavy" background effect, US-016) is dropped there
  // too, alongside the full reduced-motion case.
  const columnCount = isMobile ? 2 : 3;
  const simplifyParallax = reducedMotion || isMobile;
  const items = assets.gallery.items;
  const columns = splitIntoColumns(items, columnCount);

  useGSAP(
    () => {
      if (simplifyParallax) return;
      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          columnRefs.current.forEach((el, i) => {
            const depth = COLUMN_DEPTHS[i] ?? 0.08;
            gsap.set(el, { yPercent: (self.progress - 0.5) * depth * 100 });
          });
        },
      });
      return () => trigger.kill();
    },
    { scope: sectionRef, dependencies: [simplifyParallax, columnCount] },
  );

  return (
    <section
      id="scene-lens"
      ref={sectionRef}
      className="relative z-10 mx-auto flex max-w-6xl flex-col gap-10 px-5 py-24 sm:px-10"
    >
      <SectionHeading eyebrow={gallery.eyebrow} align="center">
        {gallery.heading}
      </SectionHeading>

      <div className={columnCount === 2 ? "grid grid-cols-2 gap-4" : "grid grid-cols-3 gap-5"}>
        {columns.map((col, colIndex) => (
          <div
            key={colIndex}
            ref={(el) => {
              columnRefs.current[colIndex] = el;
            }}
            className="flex flex-col gap-4 sm:gap-5"
          >
            {col.map((item) => {
              const globalIndex = items.indexOf(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(globalIndex)}
                  className="focus-ring group relative block w-full overflow-hidden rounded-sm"
                  style={{ aspectRatio: `${item.width} / ${item.height}` }}
                  aria-label={`Open photo: ${item.alt}`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    sizes="(max-width: 640px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    style={{ objectPosition: item.focalPoint }}
                  />
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <Lightbox
        items={items}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </section>
  );
}

// 1x1 near-black pixel — cheap blur placeholder until real photography swaps in.
const BLUR_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
