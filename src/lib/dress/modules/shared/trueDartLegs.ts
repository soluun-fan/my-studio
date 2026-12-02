import { distance } from "@/lib/dress/geometry/distance";
import type { Dart } from "@/types/dress";
import type { Point } from "@/types/pattern";

/**
 * DECISION(D-15) TODO(pattern-maker): a dart whose legs end on a curved seam is trued by extending the shorter
 * leg along its own direction until both legs are equal (SPEC §8 dart legs ±0.5 mm).
 */
export function trueDartLegs(id: Dart["id"], apex: Point, legA: Point, legB: Point): Dart {
  const lengthA = distance(apex, legA);
  const lengthB = distance(apex, legB);
  const target = Math.max(lengthA, lengthB);
  const extend = (leg: Point, length: number) => ({
    x: apex.x + ((leg.x - apex.x) * target) / length,
    y: apex.y + ((leg.y - apex.y) * target) / length,
  });
  return { id, apex, legA: extend(legA, lengthA), legB: extend(legB, lengthB) };
}
