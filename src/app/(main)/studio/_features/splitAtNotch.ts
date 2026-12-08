import type { Notch, Point } from "@/types/pattern";

/** How close (cm) a notch must sit to a curve to be on it, and how far from either end to count as a match point. */
const ON_CURVE = 0.3;
const FROM_END = 1;

/**
 * Splits a curve (cm) at the notch that lies on it, away from its ends: the notch is where the two pieces of a seam
 * match up, so each part is sewn to its partner separately (a sleeve's cap ease stays above the notches, none goes
 * into the underarm). The curve comes back whole, as one part, when no notch lies on it.
 */
export function splitAtNotch(curve: Point[], notches: Notch[]): Point[][] {
  let walked = 0;
  for (let i = 1; i < curve.length; i++) {
    const from = curve[i - 1], to = curve[i];
    const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
    for (const notch of notches) {
      const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((notch.at.x - from.x) * dx + (notch.at.y - from.y) * dy) / length ** 2));
      const at = { x: from.x + dx * t, y: from.y + dy * t };
      if (Math.hypot(notch.at.x - at.x, notch.at.y - at.y) > ON_CURVE) continue;
      const along = walked + length * t;
      const total = curve.slice(1).reduce((sum, point, k) => sum + Math.hypot(point.x - curve[k].x, point.y - curve[k].y), 0);
      if (along < FROM_END || along > total - FROM_END) continue;
      return [[...curve.slice(0, i), at], [at, ...curve.slice(i)]];
    }
    walked += length;
  }
  return [curve];
}
