import type { GarmentSpec } from "@/types/pattern";
import { garmentKind } from "./garmentKind";
import { sleeveStyleOf } from "./sleeveStyleOf";

/**
 * Whether the spec's sleeves end in a cuff: a jacket's when asked for (with a rib band at its hem, D-60); of the rest only a tee's; a bishop sleeve always (it is gathered into one), a bell never (it hangs
 * open: gathered into a cuff its wide hem folded through itself), any other when asked for.
 */
export function isCuffed(spec: GarmentSpec): boolean {
  if (garmentKind(spec) === "jacket") return spec.style.hasCuffs === true;
  const sleeve = sleeveStyleOf(spec);
  return garmentKind(spec) === "tee" && sleeve !== "bell" && (sleeve === "bishop" || spec.style.hasCuffs === true);
}
