#!/usr/bin/env node
/**
 * Generates on-brand SVG placeholder art for every asset slot in the registry.
 * Output is abstract stage-light imagery (gradients, rays, silhouette shapes) —
 * never a real or lookalike face — so client photography can drop in later
 * with zero code changes (see PRD AS-3 / AS-4).
 *
 * Run: node scripts/generate-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "media", "placeholders");

const PALETTES = {
  gold: ["#1c1719", "#3a2a1c", "#cda45e"],
  magenta: ["#150c14", "#4a1f42", "#9a3f7d"],
  violet: ["#0f0c1a", "#2a1f4a", "#4f3b78"],
  void: ["#0a0908", "#1c1719", "#3a2a1c"],
};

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
  // A soft abstract performer silhouette — shoulders + head arc — never a real face.
  const headR = h * 0.09;
  const headCy = h * 0.32;
  const shoulderW = w * 0.22;
  return `
    <ellipse cx="${cx}" cy="${headCy}" rx="${headR}" ry="${headR * 1.15}" fill="black" opacity="0.55" />
    <path d="M ${cx - shoulderW} ${h} C ${cx - shoulderW} ${headCy + headR * 2.6}, ${cx - shoulderW * 0.4} ${headCy + headR * 1.6}, ${cx} ${headCy + headR * 1.5} C ${cx + shoulderW * 0.4} ${headCy + headR * 1.6}, ${cx + shoulderW} ${headCy + headR * 2.6}, ${cx + shoulderW} ${h} Z" fill="black" opacity="0.5" />
  `;
}

function rays(rand, w, h, color) {
  let out = "";
  const count = 5 + Math.floor(rand() * 3);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const width = w * (0.03 + rand() * 0.05);
    const opacity = (0.06 + rand() * 0.1).toFixed(2);
    out += `<polygon points="${x},0 ${x + width},0 ${x + width * 3},${h} ${x - width * 2},${h}" fill="${color}" opacity="${opacity}" />`;
  }
  return out;
}

function grain(seed) {
  return `
    <filter id="grain-${seed}">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="noise"/>
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0"/>
      <feComposite operator="over" in2="SourceGraphic"/>
    </filter>
  `;
}

function svgPlaceholder({ id, w, h, palette = "gold", label, withFigure = true }) {
  const seed = hashSeed(id);
  const rand = mulberry32(seed);
  const [c0, c1, c2] = PALETTES[palette] ?? PALETTES.gold;
  const angle = Math.floor(rand() * 360);
  const cx = w * (0.35 + rand() * 0.3);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg-${seed}" gradientTransform="rotate(${angle})">
      <stop offset="0%" stop-color="${c0}" />
      <stop offset="55%" stop-color="${c1}" />
      <stop offset="100%" stop-color="${c2}" />
    </linearGradient>
    <radialGradient id="spot-${seed}" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.35" />
      <stop offset="100%" stop-color="${c2}" stop-opacity="0" />
    </radialGradient>
    ${grain(seed)}
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg-${seed})" />
  <rect width="${w}" height="${h}" fill="url(#spot-${seed})" />
  <g>${rays(rand, w, h, c2)}</g>
  ${withFigure ? `<g opacity="0.9">${silhouette(rand, w, h, cx)}</g>` : ""}
  <rect width="${w}" height="${h}" filter="url(#grain-${seed})" opacity="0.6" />
  <text x="16" y="${h - 16}" font-family="ui-monospace, monospace" font-size="${Math.max(10, w * 0.014)}" fill="#f3ede2" opacity="0.35">ph · ${label}</text>
</svg>`;
}

const SLOTS = [
  { id: "hero-portrait", file: "ph-hero-portrait.svg", w: 2000, h: 2500, palette: "gold", label: "hero.portrait" },
  { id: "hero-bg-texture", file: "ph-hero-bg-texture.svg", w: 2400, h: 1600, palette: "void", label: "hero.bgTexture", withFigure: false },
  { id: "story-portrait-01", file: "ph-story-portrait-01.svg", w: 1500, h: 2000, palette: "magenta", label: "story.portrait01" },
  { id: "story-portrait-02", file: "ph-story-portrait-02.svg", w: 1500, h: 2000, palette: "gold", label: "story.portrait02" },
  { id: "stage-performance-01", file: "ph-stage-performance-01.svg", w: 1920, h: 1080, palette: "violet", label: "stage.performance01" },
  { id: "stage-performance-02", file: "ph-stage-performance-02.svg", w: 1920, h: 1080, palette: "magenta", label: "stage.performance02" },
  { id: "stage-performance-03", file: "ph-stage-performance-03.svg", w: 1920, h: 1080, palette: "gold", label: "stage.performance03" },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({
    id: `music-thumb-${n}`,
    file: `ph-music-thumb-${n}.svg`,
    w: 1280,
    h: 720,
    palette: ["gold", "magenta", "violet"][n % 3],
    label: `music.videoThumbs[${n}]`,
  })),
  ...Array.from({ length: 12 }, (_, i) => i + 1).map((n) => ({
    id: `gallery-item-${n}`,
    file: `ph-gallery-item-${n}.svg`,
    w: n % 3 === 0 ? 1600 : 1200,
    h: n % 4 === 0 ? 1500 : 1600,
    palette: ["gold", "magenta", "violet", "void"][n % 4],
    label: `gallery.items[${n}]`,
  })),
  { id: "booking-bg", file: "ph-booking-bg.svg", w: 2400, h: 1600, palette: "violet", label: "booking.bgImage" },
  ...[1, 2, 3, 4, 5].map((n) => ({
    id: `scene-transition-${n}`,
    file: `ph-scene-transition-${n}.svg`,
    w: 2400,
    h: 1350,
    palette: ["gold", "magenta", "violet", "gold", "void"][n - 1],
    label: `scene.transitions[${n}]`,
    withFigure: n !== 5,
  })),
  { id: "og-image", file: "ph-og-image.svg", w: 1200, h: 630, palette: "gold", label: "og.image" },
];

mkdirSync(OUT_DIR, { recursive: true });

for (const slot of SLOTS) {
  const svg = svgPlaceholder(slot);
  writeFileSync(join(OUT_DIR, slot.file), svg, "utf8");
}

console.log(`Generated ${SLOTS.length} placeholder assets in ${OUT_DIR}`);
