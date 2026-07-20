#!/usr/bin/env node
/**
 * Validates the asset registry (src/content/assets.ts): every registered
 * `src` path must resolve to an existing, non-empty file under /public.
 * Warns loudly on anything still pointing at a `ph-*` placeholder so swaps
 * are auditable (PRD AS-4).
 *
 * Run: npm run check:assets
 */
import { existsSync, statSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const PUBLIC_DIR = join(ROOT, "public");

/** FR-3: components must resolve media through the registry, never a raw path. */
function findDirectAssetImports() {
  const offenders = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const p = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(p);
        continue;
      }
      if (![".ts", ".tsx"].includes(extname(entry.name))) continue;
      if (p === join(ROOT, "src/content/assets.ts")) continue;
      const contents = readFileSync(p, "utf8");
      if (/["'`]\/media\//.test(contents)) offenders.push(p.replace(ROOT + "/", ""));
    }
  };
  walk(join(ROOT, "src/components"));
  walk(join(ROOT, "src/app"));
  return offenders;
}

const { flattenAssets } = await import(join(ROOT, "src/content/assets.ts"));

const slots = flattenAssets();
let missing = 0;
let placeholderCount = 0;

for (const slot of slots) {
  if (slot.type === "youtube") continue; // no local file to check
  const p = join(PUBLIC_DIR, slot.src.replace(/^\//, ""));
  const exists = existsSync(p);
  if (!exists) {
    console.error(`✗ MISSING  ${slot.id} -> ${slot.src}`);
    missing++;
    continue;
  }
  const stat = statSync(p);
  if (stat.size === 0) {
    console.error(`✗ EMPTY    ${slot.id} -> ${slot.src}`);
    missing++;
    continue;
  }
  if (slot.isPlaceholder) placeholderCount++;
}

console.log(`\nChecked ${slots.length} asset slots.`);
console.log(`  ${placeholderCount} still resolve to a placeholder file (swap these with client assets).`);

const offenders = findDirectAssetImports();
if (offenders.length > 0) {
  console.error(`\n✗ Direct /media/ path found outside the registry (FR-3 violation):`);
  offenders.forEach((f) => console.error(`    ${f}`));
  missing++;
}

if (missing > 0) {
  console.error(`\n${missing} problem(s) — failing.`);
  process.exit(1);
}
console.log("  0 missing, 0 direct-path violations. OK.");
