import type { BindingCut, BindingPart } from "@/types/addedPart";
import { biasStrips } from "./biasStrips";
import { ORNAMENT_SIZES } from "./ornamentSizes";

/**
 * How a binding wrapping `edgeLength` cm of edge is cut (D-71): bias strips, four times as wide as it shows, as long as the edge with
 * its ends to overlap, each of `rings` rings (sleeve ends) bound with its own. TODO(pattern-maker): the sizes (`ORNAMENT_SIZES`).
 */
export function bindingCut({ on, width }: Pick<BindingPart, "on" | "width">, edgeLength: number, rings = 1): BindingCut {
  // Each ring (a sleeve end) is bound with its own strips.
  const { strips, length } = biasStrips(edgeLength / rings + ORNAMENT_SIZES.ends);
  return { kind: "binding", on, width, edgeLength, strips: strips * rings, length, cutWidth: width * ORNAMENT_SIZES.bindingCut };
}
