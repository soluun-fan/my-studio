import type { BindingCut, BindingPart, KnotCut, KnotPart } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { bindingCut } from "./bindingCut";
import { deelTrimLengths } from "./deelTrimLengths";
import { knotCut } from "./knotCut";
import { trimEdgesOf } from "./trimEdgesOf";

/** How a binding or a row of knot buttons is cut on this garment (D-73); undefined when the garment has no such edge. */
export function trimShapeOf(spec: GarmentSpec, part: BindingPart | KnotPart): BindingCut | KnotCut | undefined {
  if (!trimEdgesOf(spec).includes(part.on)) return undefined;
  const lengths = deelTrimLengths(spec);
  if (part.kind === "knots") return knotCut(part, lengths.opening.length);
  const { length, rings } = lengths[part.on];
  return bindingCut(part, length, rings);
}
