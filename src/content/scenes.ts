/**
 * Storyboard chapter config (PRD §3, §5 US-005). Drives both the fixed
 * background layer stack (`SceneCanvas`) and navigation/scroll-spy, so the
 * two never drift out of sync.
 */

export type SceneTint = "gold" | "magenta" | "violet";

export interface SceneConfig {
  /** Matches the content section's `id="scene-{id}"`. */
  id: string;
  navLabel: string;
  tint: SceneTint;
  /** Index into assets.scene.transitions, or null for the hero (uses hero.bgTexture). */
  backgroundAssetIndex: number | null;
  /** 0–1: how strongly the background layer parallaxes against scroll. */
  parallaxDepth: number;
}

export const scenes: SceneConfig[] = [
  { id: "hero", navLabel: "Home", tint: "gold", backgroundAssetIndex: null, parallaxDepth: 0.12 },
  { id: "story", navLabel: "The Story", tint: "magenta", backgroundAssetIndex: 0, parallaxDepth: 0.22 },
  { id: "stage", navLabel: "The Stage", tint: "violet", backgroundAssetIndex: 1, parallaxDepth: 0.18 },
  { id: "music", navLabel: "The Music", tint: "gold", backgroundAssetIndex: 2, parallaxDepth: 0.26 },
  { id: "lens", navLabel: "The Lens", tint: "violet", backgroundAssetIndex: 3, parallaxDepth: 0.18 },
  { id: "invitation", navLabel: "Book", tint: "magenta", backgroundAssetIndex: 4, parallaxDepth: 0.1 },
];

/**
 * Editorial vignette, not stage lighting: a plain black gradient for text
 * legibility plus a barely-there tint wash (4–6% opacity, desaturated) to
 * tell chapters apart without reading as colored concert lights. Photography
 * should carry the mood once real assets land — this is scaffolding, not
 * decoration.
 */
export const TINT_GRADIENTS: Record<SceneTint, string> = {
  gold: "linear-gradient(180deg, rgba(10,10,9,0.5) 0%, rgba(10,10,9,0.72) 55%, rgba(10,10,9,0.95) 100%), linear-gradient(180deg, rgba(163,137,95,0.05), rgba(163,137,95,0.05))",
  magenta: "linear-gradient(180deg, rgba(10,10,9,0.5) 0%, rgba(10,10,9,0.72) 55%, rgba(10,10,9,0.95) 100%), linear-gradient(180deg, rgba(107,74,90,0.05), rgba(107,74,90,0.05))",
  violet: "linear-gradient(180deg, rgba(10,10,9,0.5) 0%, rgba(10,10,9,0.72) 55%, rgba(10,10,9,0.95) 100%), linear-gradient(180deg, rgba(74,70,88,0.05), rgba(74,70,88,0.05))",
};
