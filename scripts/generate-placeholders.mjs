#!/usr/bin/env node
/**
 * Generates on-brand SVG placeholder art for every asset slot in the registry.
 * Output is quiet, near-monochrome editorial imagery — a dark studio vignette
 * and a soft silhouette, never colored stage-light rays and never a real or
 * lookalike face — so client photography can drop in later with zero code
 * changes (see PRD AS-3 / AS-4). Kept deliberately restrained: three near-
 * black tones plus a single muted brass whisper, matching the site's
 * Gucci/Zara-adjacent "quiet luxury" direction, not a concert-flyer look.
 *
 * Run: node scripts/generate-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "media", "placeholders");

// Every palette is a near-black studio tone with only a whisper of warmth —
// no saturated color families. "warm"/"cool"/"neutral" replace the old
// gold/magenta/violet names since they no longer read as distinct hues.
const PALETTES = {
  warm: ["#141210", "#1c1815", "#141210"],
  cool: ["#111213", "#181a1c", "#111213"],
  neutral: ["#0e0d0c", "#161513", "#0e0d0c"],
};
const ACCENT = "#a3895f"; // --color-gold — used only as a 3–5% whisper

/** Simple deterministic PRNG so re-runs are stable per seed. */
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return h;
}

function silhouette(rand, w, h, cx) {
  // A slim, quiet performer silhouette — shoulders + head arc — never a real
  // face. Softer and narrower than a bold festival-poster shape.
  const headR = h * 0.07;
  const headCy = h * 0.3;
  const shoulderW = w * 0.15;
  return `
    <ellipse cx="${cx}" cy="${headCy}" rx="${headR}" ry="${headR * 1.15}" fill="black" opacity="0.4" />
    <path d="M ${cx - shoulderW} ${h} C ${cx - shoulderW} ${headCy + headR * 2.8}, ${cx - shoulderW * 0.35} ${headCy + headR * 1.7}, ${cx} ${headCy + headR * 1.6} C ${cx + shoulderW * 0.35} ${headCy + headR * 1.7}, ${cx + shoulderW} ${headCy + headR * 2.8}, ${cx + shoulderW} ${h} Z" fill="black" opacity="0.35" />
  `;
}

function grain(seed) {
  return `
    <filter id="grain-${seed}">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="noise"/>
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.04 0"/>
      <feComposite operator="over" in2="SourceGraphic"/>
    </filter>
  `;
}

function svgPlaceholder({ id, w, h, palette = "neutral", label, withFigure = true }) {
  const seed = hashSeed(id);
  const rand = mulberry32(seed);
  const [c0, c1] = PALETTES[palette] ?? PALETTES.neutral;
  const cx = w * (0.4 + rand() * 0.2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="bg-${seed}" cx="50%" cy="38%" r="75%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="100%" stop-color="${c0}" />
    </radialGradient>
    <radialGradient id="whisper-${seed}" cx="${(cx / w) * 100}%" cy="30%" r="55%">
      <stop offset="0%" stop-color="${ACCENT}" stop-opacity="0.05" />
      <stop offset="100%" stop-color="${ACCENT}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="vignette-${seed}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.28" />
      <stop offset="35%" stop-color="#000000" stop-opacity="0" />
      <stop offset="75%" stop-color="#000000" stop-opacity="0" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.4" />
    </linearGradient>
    ${grain(seed)}
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg-${seed})" />
  <rect width="${w}" height="${h}" fill="url(#whisper-${seed})" />
  ${withFigure ? `<g>${silhouette(rand, w, h, cx)}</g>` : ""}
  <rect width="${w}" height="${h}" fill="url(#vignette-${seed})" />
  <rect width="${w}" height="${h}" filter="url(#grain-${seed})" opacity="0.5" />
  <rect x="${w * 0.02}" y="${h * 0.02}" width="${w * 0.96}" height="${h * 0.96}" fill="none" stroke="#f3efe6" stroke-opacity="0.08" stroke-width="1" />
  <text x="16" y="${h - 16}" font-family="ui-monospace, monospace" font-size="${Math.max(10, w * 0.012)}" fill="#f3efe6" opacity="0.28">ph · ${label}</text>
</svg>`;
}

const SLOTS = [
  { id: "hero-portrait", file: "ph-hero-portrait.svg", w: 2000, h: 2500, palette: "warm", label: "hero.portrait" },
  { id: "hero-bg-texture", file: "ph-hero-bg-texture.svg", w: 2400, h: 1600, palette: "neutral", label: "hero.bgTexture", withFigure: false },
  { id: "story-portrait-01", file: "ph-story-portrait-01.svg", w: 1500, h: 2000, palette: "cool", label: "story.portrait01" },
  { id: "story-portrait-02", file: "ph-story-portrait-02.svg", w: 1500, h: 2000, palette: "warm", label: "story.portrait02" },
  { id: "stage-performance-01", file: "ph-stage-performance-01.svg", w: 1920, h: 1080, palette: "cool", label: "stage.performance01" },
  { id: "stage-performance-02", file: "ph-stage-performance-02.svg", w: 1920, h: 1080, palette: "neutral", label: "stage.performance02" },
  { id: "stage-performance-03", file: "ph-stage-performance-03.svg", w: 1920, h: 1080, palette: "warm", label: "stage.performance03" },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({
    id: `music-thumb-${n}`,
    file: `ph-music-thumb-${n}.svg`,
    w: 1280,
    h: 720,
    palette: ["warm", "cool", "neutral"][n % 3],
    label: `music.videoThumbs[${n}]`,
  })),
  ...Array.from({ length: 12 }, (_, i) => i + 1).map((n) => ({
    id: `gallery-item-${n}`,
    file: `ph-gallery-item-${n}.svg`,
    w: n % 3 === 0 ? 1600 : 1200,
    h: n % 4 === 0 ? 1500 : 1600,
    palette: ["warm", "cool", "neutral", "warm"][n % 4],
    label: `gallery.items[${n}]`,
  })),
  { id: "booking-bg", file: "ph-booking-bg.svg", w: 2400, h: 1600, palette: "cool", label: "booking.bgImage" },
  ...[1, 2, 3, 4, 5].map((n) => ({
    id: `scene-transition-${n}`,
    file: `ph-scene-transition-${n}.svg`,
    w: 2400,
    h: 1350,
    palette: ["warm", "cool", "neutral", "warm", "neutral"][n - 1],
    label: `scene.transitions[${n}]`,
    withFigure: n !== 5,
  })),
  { id: "og-image", file: "ph-og-image.svg", w: 1200, h: 630, palette: "warm", label: "og.image" },
];

mkdirSync(OUT_DIR, { recursive: true });

for (const slot of SLOTS) {
  const svg = svgPlaceholder(slot);
  writeFileSync(join(OUT_DIR, slot.file), svg, "utf8");
}

console.log(`Generated ${SLOTS.length} placeholder assets in ${OUT_DIR}`);
