/** Brightness (channel sum) under which two colours are both too dark to tell apart: a black belt on navy cloth, or its shadow. */
const DARK_SUM = 200;
/** Chromaticity gap between two cloths: wider than `isDistinctColour`'s, as shading on a saturated cloth shifts its hue a little. */
const HUE_GAP = 0.09;
/** Brightness ratio past which two colours of one hue are two cloths (white piping on navy), not a deep fold on one. */
const LIGHT_RATIO = 2.5;

/**
 * How far apart two RGB colours on a garment are as cloths: over 1 they are two cloths (a sash or an edging on the body), under 1 one
 * cloth in light and shadow; the larger, the plainer the contrast. Stricter than `isDistinctColour`: a trim coloured wrongly is worse
 * than none, so two dark colours are never told apart (0).
 */
export function clothGap(a: readonly number[], b: readonly number[]): number {
  const sumA = a[0] + a[1] + a[2] + 1, sumB = b[0] + b[1] + b[2] + 1;
  if (Math.max(sumA, sumB) < DARK_SUM) return 0;
  const hueGap = Math.hypot(a[0] / sumA - b[0] / sumB, a[1] / sumA - b[1] / sumB) * Math.min(1, Math.min(sumA, sumB) / DARK_SUM);
  return Math.max(hueGap / HUE_GAP, Math.max(sumA, sumB) / Math.min(sumA, sumB) / LIGHT_RATIO);
}
