import { distance } from "@/lib/dress/geometry/distance";
import type { Dart } from "@/types/dress";

/** The largest |leg A − leg B| over the darts, in mm (0 when there are none). NaN legs give NaN. */
export function worstDartLegDifference(darts: Dart[]): number {
  const differences = darts.map((dart) => Math.abs(distance(dart.apex, dart.legA) - distance(dart.apex, dart.legB)));
  return differences.length > 0 ? Math.max(...differences) : 0;
}
