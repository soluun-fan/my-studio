import type { PieceDraft } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { polylineLength } from "./polylineLength";

/** Length of a half bodice's neck seam (its first outline segment), in cm. */
export function necklineSeamLength(bodice: PieceDraft): number {
  return polylineLength(flattenOutline(bodice.start, bodice.outline.slice(0, 1)).points);
}
