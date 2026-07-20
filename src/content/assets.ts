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
const REAL = "/media/photography";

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

/** Real client photography (AI-generated, likeness-referenced) — same shape as `img()` but not a placeholder. */
function photo(
  id: string,
  file: string,
  alt: string,
  width: number,
  height: number,
  focalPoint = "50% 50%",
): AssetSlot {
  return { id, type: "image", src: `${REAL}/${file}`, alt, width, height, focalPoint, isPlaceholder: false };
}

export const assets = {
  hero: {
    portrait: photo(
      "hero.portrait",
      "myssah-iifa-raw.jpg",
      "Myssah at the IIFA Awards green carpet, Toronto",
      2752,
      1536,
      "48% 25%",
    ),
    bgTexture: photo(
      "hero.bgTexture",
      "myssah-empty-stage.jpg",
      "Empty concert stage before the show, single warm spotlight and haze",
      2752,
      1536,
      "50% 40%",
    ),
  },
  story: {
    portrait01: photo(
      "story.portrait01",
      "myssah-bw-portrait.jpg",
      "Editorial black-and-white portrait of Myssah",
      1152,
      1536,
      "50% 25%",
    ),
    portrait02: photo(
      "story.portrait02",
      "myssah-crowd-clap.jpg",
      "Myssah on stage, clapping toward the crowd",
      1024,
      858,
      "50% 25%",
    ),
  },
  stage: {
    performance01: photo(
      "stage.performance01",
      "myssah-stage-01.jpg",
      "Myssah performing live, eyes closed, warm stage light",
      2752,
      1536,
      "45% 40%",
    ),
    performance02: photo(
      "stage.performance02",
      "myssah-stage-02.jpg",
      "Myssah performing live, wide shot with warm stage light",
      2752,
      1536,
      "40% 40%",
    ),
    performance03: photo(
      "stage.performance03",
      "myssah-crowd-reach.jpg",
      "Myssah reaching out to the crowd, warm stage light",
      1024,
      858,
      "40% 40%",
    ),
  },
  music: {
    videoThumbs: [
      ...[1, 2, 3].map((n) =>
        img(`music.videoThumbs[${n}]`, `ph-music-thumb-${n}.svg`, `Performance video thumbnail ${n}`, 1280, 720),
      ),
      photo("music.videoThumbs[4]", "myssah-studio-console.jpg", "Myssah in the recording studio", 1024, 858, "40% 35%"),
      photo("music.videoThumbs[5]", "myssah-singing-mic.jpg", "Myssah singing live, eyes closed", 1024, 858, "35% 35%"),
      photo("music.videoThumbs[6]", "myssah-award-gesture.jpg", "Myssah performing live on an award-show stage", 1024, 858, "45% 30%"),
    ] as AssetSlot[],
  },
  gallery: {
    items: [
      photo("gallery.items[1]", "myssah-gown-02.jpg", "Myssah in a flowing dark gown, mid-turn", 2752, 1536, "45% 30%"),
      photo("gallery.items[2]", "myssah-gown-01.jpg", "Myssah in a flowing dark gown, mid-turn", 2752, 1536, "48% 30%"),
      photo("gallery.items[3]", "myssah-candid-01.jpg", "Myssah backstage, candid black-and-white", 2752, 1536, "55% 40%"),
      photo("gallery.items[4]", "myssah-candid-02.jpg", "Myssah backstage, candid black-and-white", 2752, 1536, "50% 45%"),
      photo("gallery.items[5]", "myssah-mic-detail.jpg", "Detail shot, hand resting on a vintage microphone", 2752, 1536, "40% 50%"),
      photo("gallery.items[6]", "myssah-stage-03.jpg", "Myssah performing live at a vintage microphone stand", 2752, 1536, "48% 35%"),
      photo("gallery.items[7]", "myssah-jewelry-detail.jpg", "Detail shot, Myssah adjusting an earring", 1024, 858, "45% 40%"),
      photo("gallery.items[8]", "myssah-crowd-clap.jpg", "Myssah on stage, clapping toward the crowd", 1024, 858, "50% 40%"),
      photo("gallery.items[9]", "myssah-stage-01.jpg", "Myssah performing live, eyes closed, warm stage light", 2752, 1536, "45% 40%"),
      photo("gallery.items[10]", "myssah-stage-02.jpg", "Myssah performing live, wide shot with warm stage light", 2752, 1536, "40% 40%"),
      photo("gallery.items[11]", "myssah-studio-console.jpg", "Myssah in the recording studio", 1024, 858, "40% 35%"),
      photo("gallery.items[12]", "myssah-award-gesture.jpg", "Myssah performing live on an award-show stage", 1024, 858, "45% 30%"),
    ] as AssetSlot[],
  },
  booking: {
    bgImage: photo(
      "booking.bgImage",
      "myssah-empty-stage.jpg",
      "Empty concert stage before the show, single warm spotlight and haze",
      2752,
      1536,
      "50% 40%",
    ),
  },
  scene: {
    transitions: [
      photo("scene.transitions[1]", "myssah-candid-02.jpg", "Myssah backstage, candid black-and-white", 2752, 1536, "50% 45%"),
      photo("scene.transitions[2]", "myssah-empty-stage.jpg", "Empty concert stage, warm spotlight and haze", 2752, 1536, "50% 40%"),
      photo("scene.transitions[3]", "myssah-stage-02.jpg", "Myssah performing live, wide shot with warm stage light", 2752, 1536, "40% 40%"),
      photo("scene.transitions[4]", "myssah-crowd-reach.jpg", "Myssah reaching out to the crowd, warm stage light", 1024, 858, "40% 40%"),
      photo("scene.transitions[5]", "myssah-gown-01.jpg", "Myssah in a flowing dark gown, mid-turn", 2752, 1536, "48% 30%"),
    ] as AssetSlot[],
  },
  og: {
    image: photo("og.image", "myssah-og-image.jpg", "Myssah — official artist site", 1200, 630),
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
