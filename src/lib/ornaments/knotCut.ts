import type { KnotCut, KnotPart } from "@/types/addedPart";
import { biasStrips } from "./biasStrips";
import { ORNAMENT_SIZES } from "./ornamentSizes";

/**
 * How `count` fabric knot buttons and their loops are cut (D-73): one run of bias tubing, sewn, turned, then cut into a knot's and a
 * loop's length for each button. They sit at even spacing down the opening (`opening` cm long), the first and last a little in from its ends.
 */
export function knotCut({ count }: Pick<KnotPart, "count">, opening: number): KnotCut {
  const { knot, loop, tubeSpare, tubeCut, knotEnds } = ORNAMENT_SIZES;
  const { strips, length } = biasStrips(count * (knot + loop) + tubeSpare);
  const at = Array.from({ length: count }, (_, k) => (count === 1 ? 0.5 : knotEnds + ((1 - 2 * knotEnds) * k) / (count - 1)));
  const spacing = count === 1 ? 0 : Math.round(((opening * (1 - 2 * knotEnds)) / (count - 1)) * 10) / 10;
  return { kind: "knots", on: "opening", count, knotLength: knot, loopLength: loop, cutWidth: tubeCut, at, spacing, strips, length };
}
