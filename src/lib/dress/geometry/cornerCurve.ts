import type { OutlineSegment, Point } from "@/types/pattern";
import { distance } from "./distance";

/** Bézier handle share that makes a quarter-ellipse-like curve. */
const KAPPA = 0.55;

/**
 * A neck-style curve from `start` to `end` that leaves `start` along `startDir` and arrives at `end`
 * along `endDir`. The handles point at the corner where the two tangent lines meet, so the curve stays
 * inside that corner (no dip past the CB/CF level).
 */
export function cornerCurve(start: Point, startDir: Point, end: Point, endDir: Point): OutlineSegment {
  // Solve start + s·startDir = end − t·endDir (i.e. s·startDir + t·endDir = end − start) for the corner.
  const det = startDir.x * endDir.y - startDir.y * endDir.x;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const s = (dx * endDir.y - dy * endDir.x) / det;
  const t = (startDir.x * dy - startDir.y * dx) / det;

  const fallback = distance(start, end) / 3;
  const startHandle = Number.isFinite(s) && s > 0 ? s * KAPPA : fallback;
  const endHandle = Number.isFinite(t) && t > 0 ? t * KAPPA : fallback;

  return {
    kind: "cubic",
    c1: { x: start.x + startDir.x * startHandle, y: start.y + startDir.y * startHandle },
    c2: { x: end.x - endDir.x * endHandle, y: end.y - endDir.y * endHandle },
    to: end,
  };
}
