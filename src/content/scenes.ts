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

export const TINT_GRADIENTS: Record<SceneTint, string> = {
  gold: "linear-gradient(180deg, rgba(10,9,8,0.55) 0%, rgba(28,23,25,0.75) 55%, rgba(10,9,8,0.95) 100%), radial-gradient(120% 90% at 50% 20%, rgba(205,164,94,0.22) 0%, rgba(10,9,8,0) 60%)",
  magenta: "linear-gradient(180deg, rgba(10,9,8,0.55) 0%, rgba(26,15,23,0.78) 55%, rgba(10,9,8,0.95) 100%), radial-gradient(120% 90% at 50% 20%, rgba(154,63,125,0.26) 0%, rgba(10,9,8,0) 60%)",
  violet: "linear-gradient(180deg, rgba(10,9,8,0.55) 0%, rgba(20,17,32,0.78) 55%, rgba(10,9,8,0.95) 100%), radial-gradient(120% 90% at 50% 20%, rgba(79,59,120,0.28) 0%, rgba(10,9,8,0) 60%)",
};
