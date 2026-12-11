import type { PieceDraft } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { polylineLength } from "./polylineLength";

/** Length of a half bodice's neck seam (its leading segments tagged `neck`, or its first segment), in cm. */
export function necklineSeamLength(bodice: PieceDraft): number {
  const neck = bodice.outline.findIndex((segment) => segment.edge !== "neck");
  return polylineLength(flattenOutline(bodice.start, bodice.outline.slice(0, Math.max(1, neck))).points);
}
