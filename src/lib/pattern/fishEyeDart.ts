import type { FishEyeDart } from "@/types/blazer";
import type { Point } from "@/types/pattern";

/** A fish-eye dart's four legs as guide lines: from its top out to the waist each side, and down to its bottom. */
export function fishEyeDart({ x, top, waist, bottom, width }: FishEyeDart): { from: Point; to: Point }[] {
  const [left, right] = [{ x: x - width / 2, y: waist }, { x: x + width / 2, y: waist }];
  const [high, low] = [{ x, y: top }, { x, y: bottom }];
  return [{ from: high, to: left }, { from: left, to: low }, { from: high, to: right }, { from: right, to: low }];
}
