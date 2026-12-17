import type { Seam } from "@/types/sewing";
import { DEFAULT_FOLD } from "./defaultFold";

/**
 * CLO's `'` key on a picked seam (D4): a fold or flat seam becomes Turned, keeping its fold for later; a Turned seam goes back to
 * its fold, or to a right angle at strength 10 if it never had one.
 */
export function toggledTurned(seam: Pick<Seam, "kind" | "fold">): Pick<Seam, "kind" | "fold"> {
  if (seam.kind) return { kind: undefined, fold: seam.fold };
  return { kind: "fold", fold: seam.fold ?? DEFAULT_FOLD };
}
