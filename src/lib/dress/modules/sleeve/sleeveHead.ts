import { pointOnLevel } from "@/lib/dress/geometry/pointOnLevel";
import { smoothCurve } from "@/lib/dress/geometry/smoothCurve";
import type { Point } from "@/types/pattern";

type Span = { upper: number; lower: number };

/** ALD p.24 points 12→9→7→5→11. VERIFY: front pitch at 3/4 crown (D-19).
 * Curve interpolation and numerical length trueing are adaptations; physical sleeve fit needs a toile. */
export function sleeveHead(back: Span, front: Span, crown: number, extra: number, scale: number) {
  const top = { x: 0, y: 0 };
  const backPitch = pointOnLevel(top, crown / 2, back.upper + extra, -1);
  const frontPitch = pointOnLevel(top, crown * 0.75, front.upper + extra, 1);
  const backUnder = pointOnLevel(backPitch, crown, back.lower - 3, -1);
  const frontUnder = pointOnLevel(frontPitch, crown, front.lower - 3, 1);
  const offset = (a: Point, b: Point, fraction: number, amount: number): Point => {
    const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
    return { x: a.x + dx * fraction + dy / length * amount, y: a.y + dy * fraction - dx / length * amount };
  };
  const points = [backUnder, offset(backUnder, backPitch, 0.5, -7.5), backPitch,
    offset(backPitch, top, 0.5, 10), top, offset(top, frontPitch, 1 / 3, 20),
    frontPitch, offset(frontPitch, frontUnder, 0.5, -10), frontUnder].map((p) => ({ x: p.x * scale, y: p.y }));
  const curves = smoothCurve(points, { x: 1, y: 0 }, { x: 1, y: 0 });
  if (curves[3].kind === "cubic") curves[3].c2.y = 0;
  if (curves[4].kind === "cubic") curves[4].c1.y = 0;
  return { start: points[0], end: points.at(-1)!, curves, crown };
}
