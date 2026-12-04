/**
 * Radius (m) of the rounded shoulder cap: a share of the shoulder-to-underarm height, about 4.5–5 cm on an adult,
 * close to the radius of the deltoid seen from the front. Garment and form use the same rule, so the garment's
 * shoulder curve stays parallel to the body's.
 */
export function shoulderRound(shoulderY: number, armpitY: number): number {
  return Math.min(0.07, Math.max(0.035, (shoulderY - armpitY) * 0.28));
}
