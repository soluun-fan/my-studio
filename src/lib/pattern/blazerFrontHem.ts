import type { CubicPart } from "@/types/blazer";
import type { Point } from "@/types/pattern";
import { splitCubic } from "./splitCubic";

/** DECISION(D-68): the facing is 6 cm wide at the hem (`docs/drafting/adaptations.md`, front buttons and facings), from the front edge. */
const FACING_AT_HEM_CM = 6;

const pointOf = (parts: Point[], t: number) => splitCubic(parts[0], parts[1], parts[2], parts[3], t)[0][3];
/** The parameter where a cubic whose x falls from start to end reaches `x`, or where `distanceTo` from `from` falls to `distance`. */
const solve = (isPast: (t: number) => boolean) => {
  let [low, high] = [0, 1];
  for (let k = 0; k < 50; k++) { const mid = (low + high) / 2; if (isPast(mid)) high = mid; else low = mid; }
  return (low + high) / 2;
};
const part = (points: Point[]): CubicPart => ({ c1: points[1], c2: points[2], to: points[3] });

/**
 * The front's hem and front curve (ALD p.20 "front edge", p.129), in the front's cm (x from centre front to the side). 33 on the hem
 * at the front edge, 33–34 = 1 (down); the hem curves 31–34; 32 on the waist, 32–35 = (32–34)/3; 34–36 = (31–34)/5 along the hem;
 * the front curve runs 35–36. A: where the facing line meets the hem; A–B = 1 towards the front edge (p.129's step in the hem).
 * VERIFY: the book draws both curves by hand; the hem leaves the side square and the front curve leaves 35 straight down (ours).
 */
export function blazerFrontHem(sideHem: Point, edgeX: number, waistY: number): { hem: [CubicPart, CubicPart, CubicPart]; frontCurve: CubicPart; p35: Point } {
  const p34 = { x: edgeX, y: sideHem.y + 1 }, third = (sideHem.x - p34.x) / 3;
  const whole = [sideHem, { x: sideHem.x - third, y: sideHem.y }, { x: p34.x + third, y: p34.y }, p34];
  const reach = Math.hypot(sideHem.x - p34.x, sideHem.y - p34.y) / 5;
  const t36 = solve((t) => { const at = pointOf(whole, t); return Math.hypot(at.x - p34.x, at.y - p34.y) < reach; });
  const [toward36] = splitCubic(whole[0], whole[1], whole[2], whole[3], t36), p36 = toward36[3];
  // A and B on the hem 31–36; never past 36 on a short hem.
  const footX = Math.max(edgeX + FACING_AT_HEM_CM, p36.x + 1.5);
  const tA = solve((t) => pointOf(toward36, t).x < footX);
  const [toA, fromA] = splitCubic(toward36[0], toward36[1], toward36[2], toward36[3], tA);
  const tB = solve((t) => pointOf(fromA, t).x < footX - 1);
  const [toB, toEnd] = splitCubic(fromA[0], fromA[1], fromA[2], fromA[3], tB);
  const p35 = { x: edgeX, y: waistY + (p34.y - waistY) / 3 };
  const tangent = { x: toward36[3].x - toward36[2].x, y: toward36[3].y - toward36[2].y }, size = Math.hypot(tangent.x, tangent.y) || 1;
  const span = Math.hypot(p36.x - p35.x, p36.y - p35.y) * 0.5;
  const frontCurve = { c1: { x: p36.x + (tangent.x / size) * span, y: p36.y + (tangent.y / size) * span }, c2: { x: p35.x, y: p35.y + span }, to: p35 };
  return { hem: [part(toA), part(toB), part(toEnd)], frontCurve, p35 };
}
