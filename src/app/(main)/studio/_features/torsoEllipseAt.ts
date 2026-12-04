import type { Ellipse, TorsoProfile } from "@/types/garment3d";

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const frontOf = (ellipse: Ellipse) => ellipse.front ?? 1;
const mix = (from: Ellipse, to: Ellipse, t: number): Ellipse => ({ a: lerp(from.a, to.a, t), b: lerp(from.b, to.b, t), front: lerp(frontOf(from), frontOf(to), t) });
/** Neck fillet radius (m): the shoulder slope curves up into the neck instead of meeting it at a corner. */
const NECK_ROUND = 0.018;

/**
 * Half width of the upper body seen from the front. The side wall (x = shoulder.a) and the shoulder slope (a straight
 * line from the shoulder corner to the neck point) are joined by a circular arc of radius `shoulderRound`, the way
 * the deltoid rounds over a real shoulder, so cloth drapes over a curve instead of hanging off an edge.
 */
function upperHalfWidth(p: TorsoProfile, y: number, wallBottom: number): number {
  const wall = p.shoulder.a;
  const run = Math.max(1e-4, wall - p.neck.a);
  const drop = p.neckY - p.shoulderY;
  const slope = Math.atan2(drop, run);
  const radius = Math.min(p.shoulderRound, run * 0.6);
  const tangent = radius / Math.tan((Math.PI / 2 + slope) / 2);
  const arcBottom = p.shoulderY - tangent;
  if (y <= arcBottom) {
    return lerp(p.chest.a, wall, smooth(clamp01((y - wallBottom) / Math.max(1e-6, arcBottom - wallBottom))));
  }
  const arcTop = p.shoulderY + tangent * Math.sin(slope);
  if (y <= arcTop) return wall - radius + Math.sqrt(Math.max(0, radius ** 2 - (y - arcBottom) ** 2));
  const onSlope = wall - ((y - p.shoulderY) * run) / Math.max(1e-6, drop);
  if (p.neckTopY === undefined) return Math.max(p.neck.a, onSlope);
  // Concave blend from the slope into the vertical neck column.
  const neckRadius = Math.min(NECK_ROUND, run * 0.3);
  const neckTangent = neckRadius * Math.tan((Math.PI / 2 - slope) / 2);
  const blendBottom = p.neckY - neckTangent * Math.sin(slope);
  if (y <= blendBottom) return onSlope;
  const centreY = p.neckY + neckTangent;
  if (y >= centreY) return p.neck.a;
  return p.neck.a + neckRadius - Math.sqrt(Math.max(0, neckRadius ** 2 - (y - centreY) ** 2));
}

/** Cross-section ellipse at height y: hem → waist → chest, a rounded shoulder cap, the shoulder slope, then the neck. */
export function torsoEllipseAt(p: TorsoProfile, y: number): Ellipse {
  if (y <= p.waistY) return mix(p.hem, p.waist, smooth(clamp01((y - p.hemY) / (p.waistY - p.hemY))));
  if (y <= p.armpitY) return mix(p.waist, p.chest, smooth(clamp01((y - p.waistY) / (p.armpitY - p.waistY))));
  const a = upperHalfWidth(p, y, p.armpitY);
  if (y <= p.shoulderY) {
    const t = smooth(clamp01((y - p.armpitY) / (p.shoulderY - p.armpitY)));
    return { a, b: lerp(p.chest.b, p.shoulder.b, t), front: lerp(frontOf(p.chest), frontOf(p.shoulder), t) };
  }
  const t = smooth(clamp01((y - p.shoulderY) / (p.neckY - p.shoulderY)));
  return { a, b: lerp(p.shoulder.b, p.neck.b, t), front: lerp(frontOf(p.shoulder), frontOf(p.neck), t) };
}
