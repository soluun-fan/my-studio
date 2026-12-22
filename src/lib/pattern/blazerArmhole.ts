import type { OutlineSegment, Point } from "@/types/pattern";
import { smoothSegments, type CurvePoint } from "./smoothSegments";

/**
 * An armscye of the tailored jacket block (ALD p.20) from the shoulder down to the underarm: through `upper` (the shoulder point and
 * the point on the width line), then at `depth` from the corner on its 45° bisector, level into the underarm. The corner's arms run
 * up and towards the side seam (+x), on the back (8) and on the front drawn from centre front (23).
 */
export function blazerArmhole(upper: CurvePoint[], corner: Point, depth: number, underarm: Point): OutlineSegment[] {
  const bisector: CurvePoint = { x: corner.x + depth / Math.SQRT2, y: corner.y - depth / Math.SQRT2, along: { x: 1, y: 1 } };
  return smoothSegments([...upper, bisector, { ...underarm, along: { x: 1, y: 0 } }], "armhole");
}
