import { distance } from "@/lib/dress/geometry/distance";
import { rotateAbout } from "@/lib/dress/geometry/rotateAbout";
import type { Point } from "@/types/pattern";

/**
 * The far leg end of a bust dart that opens `opening` mm from `neckPoint`, with both legs equal (ALD p.16 20→27,
 * p.18 15→17). VERIFY(ALD p.16/p.18): placed on a chord about the bust point, on the side away from CF
 * (a purely horizontal step would leave the legs unequal and fail the dart-leg check).
 */
export function equalLegDartPoint(neckPoint: Point, apex: Point, opening: number): Point {
  const dartAngle = 2 * Math.asin(opening / 2 / distance(apex, neckPoint));
  const candidates = [rotateAbout(neckPoint, apex, dartAngle), rotateAbout(neckPoint, apex, -dartAngle)];
  return candidates[0].x < candidates[1].x ? candidates[0] : candidates[1];
}
