import type { OutlineSegment } from "@/types/pattern";

/**
 * The index of the outline segment that ends edge `n` (0 = the first), counting a drafted segment split by added points
 * (`continues`) as one edge, so code that reads "the fourth edge" of a draft still finds it after points are added.
 */
export function edgeEndIndex(outline: OutlineSegment[], n: number): number {
  let edge = 0;
  for (let k = 0; k < outline.length; k++) {
    if (outline[k].continues) continue;
    if (edge === n) return k;
    edge++;
  }
  return outline.length - 1;
}
