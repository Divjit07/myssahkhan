/**
 * Central asset registry (PRD AS-1).
 *
 * Every image/video slot in the site is declared here — components must
 * resolve media through `getAsset()` / `assets`, never by importing a file
 * path directly. Dropping a same-aspect-ratio file at the same `src` path
 * requires zero code changes (PRD AS-4).
 *
 * Until real client photography/video arrives, every slot below points at an
 * AI-free, procedurally generated placeholder (`ph-*.svg`, see
 * `scripts/generate-placeholders.mjs`) — abstract stage-light imagery, never
 * a real or lookalike face (PRD AS-3).
 */

export type AssetType = "image" | "video" | "youtube";

export interface AssetSlot {
  /** Semantic id, matches the key it's registered under. */
  id: string;
  type: AssetType;
  /** Public path for image/video; for youtube, the video ID. */
  src: string;
  /** WebM alt source, video slots only. */
  webmSrc?: string;
  /** Poster frame, video slots only. */
  poster?: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position value, e.g. "50% 30%". */
  focalPoint: string;
  /** True while `src` still points at a `ph-*` placeholder. */
  isPlaceholder: boolean;
}

const PH = "/media/placeholders";

function img(
  id: string,
  file: string,
  alt: string,
  width: number,
  height: number,
  focalPoint = "50% 50%",
): AssetSlot {
  return { id, type: "image", src: `${PH}/${file}`, alt, width, height, focalPoint, isPlaceholder: true };
}

export const assets = {
  hero: {
    portrait: img(
      "hero.portrait",
      "ph-hero-portrait.svg",
      "Myssah on stage under warm spotlight, mid-performance",
      2000,
      2500,
      "50% 25%",
    ),
    bgTexture: img("hero.bgTexture", "ph-hero-bg-texture.svg", "Abstract stage light texture", 2400, 1600),
  },
  story: {
    portrait01: img(
      "story.portrait01",
      "ph-story-portrait-01.svg",
      "Editorial portrait of Myssah, first look",
      1500,
      2000,
      "50% 30%",
    ),
    portrait02: img(
      "story.portrait02",
      "ph-story-portrait-02.svg",
      "Editorial portrait of Myssah, second look",
      1500,
      2000,
      "50% 30%",
    ),
  },
  stage: {
    performance01: img(
      "stage.performance01",
      "ph-stage-performance-01.svg",
      "Live performance moment, wide stage shot",
      1920,
      1080,
    ),
    performance02: img(
      "stage.performance02",
      "ph-stage-performance-02.svg",
      "Live performance moment, crowd energy",
      1920,
      1080,
    ),
    performance03: img(
      "stage.performance03",
      "ph-stage-performance-03.svg",
      "Live performance moment, closing number",
      1920,
      1080,
    ),
  },
  music: {
    videoThumbs: [1, 2, 3, 4, 5, 6].map((n) =>
      img(`music.videoThumbs[${n}]`, `ph-music-thumb-${n}.svg`, `Performance video thumbnail ${n}`, 1280, 720),
    ),
  },
  gallery: {
    items: Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
      const w = n % 3 === 0 ? 1600 : 1200;
      const h = n % 4 === 0 ? 1500 : 1600;
      return img(`gallery.items[${n}]`, `ph-gallery-item-${n}.svg`, `Gallery photo ${n} of Myssah`, w, h);
    }),
  },
  booking: {
    bgImage: img("booking.bgImage", "ph-booking-bg.svg", "Abstract stage light backdrop for booking page", 2400, 1600),
  },
  scene: {
    transitions: [1, 2, 3, 4, 5].map((n) =>
      img(`scene.transitions[${n}]`, `ph-scene-transition-${n}.svg`, `Storyboard background layer ${n}`, 2400, 1350),
    ),
  },
  og: {
    image: img("og.image", "ph-og-image.svg", "Myssah — official artist site", 1200, 630),
  },
} as const;

export type AssetRegistry = typeof assets;

/** Flat list of every slot, used by the `check:assets` validation script. */
export function flattenAssets(): AssetSlot[] {
  const out: AssetSlot[] = [];
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if ("id" in node && "src" in node && "type" in node) {
      out.push(node as AssetSlot);
      return;
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit);
      else visit(value);
    }
  };
  visit(assets);
  return out;
}
