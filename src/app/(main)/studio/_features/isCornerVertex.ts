import type { Point } from "@/types/pattern";

/** Radians the outline must turn for a point to count as a corner; less is a step along a curve. */
const CORNER_TURN = 0.6;

/** Whether the outline really turns at point `k`: a curve drawn as many short lines has a point every centimetre, no corner. */
export function isCornerVertex(points: Point[], k: number): boolean {
  const before = points[k - 1] ?? points[points.length - 1], at = points[k], after = points[(k + 1) % points.length];
  const turn = Math.abs(Math.atan2(after.y - at.y, after.x - at.x) - Math.atan2(at.y - before.y, at.x - before.x));
  return Math.min(turn, 2 * Math.PI - turn) > CORNER_TURN;
}
