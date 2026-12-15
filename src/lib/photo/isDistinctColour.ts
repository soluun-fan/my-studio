/** Smallest chromaticity gap between two cloths; shading keeps chromaticity, a beige and a grey are about 0.02 apart. */
const HUE_GAP = 0.04;
/** Brightness ratio past which two colours of one hue are two cloths (white on navy), not a fold's shadow on one. */
const LIGHT_RATIO = 2.2;
/** Below this channel sum the chromaticity of dark cloth is mostly noise, so its gap counts for less. */
const DARK_SUM = 150;

/** Whether two RGB colours are different cloths rather than one cloth in light and shadow. */
export function isDistinctColour(a: number[], b: number[]): boolean {
  const sumA = a[0] + a[1] + a[2] + 1, sumB = b[0] + b[1] + b[2] + 1;
  const hueGap = Math.hypot(a[0] / sumA - b[0] / sumB, a[1] / sumA - b[1] / sumB) * Math.min(1, Math.min(sumA, sumB) / DARK_SUM);
  return hueGap > HUE_GAP || Math.max(sumA, sumB) / Math.min(sumA, sumB) > LIGHT_RATIO;
}
