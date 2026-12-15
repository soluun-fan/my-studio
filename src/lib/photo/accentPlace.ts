import type { AccentPlace } from "@/types/fabric";

/**
 * Where on the garment a second colour sits, from the share of its pixels (`at`, 0–1 across and down the garment's box) in each
 * part: round the neck (top middle), on both sleeves (upper outer thirds), in a band round the waist, else a panel of the body.
 */
export function accentPlace(at: { x: number; y: number }[]): AccentPlace {
  const share = (test: (point: { x: number; y: number }) => boolean) => at.filter(test).length / Math.max(1, at.length);
  if (share(({ x, y }) => y < 0.22 && Math.abs(x - 0.5) < 0.25) > 0.6) return "neck";
  const left = share(({ x, y }) => x < 0.3 && y < 0.7), right = share(({ x, y }) => x > 0.7 && y < 0.7);
  if (left + right > 0.7 && Math.min(left, right) > 0.2) return "sleeves";
  const across = share(({ x }) => x < 0.3) > 0.15 && share(({ x }) => x > 0.7) > 0.15;
  if (share(({ y }) => y > 0.3 && y < 0.7) > 0.8 && across) return "waist";
  return "body";
}
