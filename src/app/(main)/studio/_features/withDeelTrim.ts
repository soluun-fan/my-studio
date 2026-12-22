import { withTrimDyes } from "@/lib/pattern/withTrimDyes";
import type { GarmentSpec } from "@/types/pattern";
import type { DeelTrims } from "./deelTrimsOf";
import { contrastingHex } from "./contrastingHex";

/**
 * The deel with one trim choice of the Style step made, in one change (one undo step): the edging strips and the cuff (the sleeve
 * facings, or the цомбон cuff) cut in a contrast colour or in the deel's own cloth (D-72/D-76 piece colours, never draped), the knot
 * buttons drafted or left out (D-75), the цомбон cuff drafted or not (D-66). A contrast keeps a colour already picked, else takes
 * one that stands out on `dyeHex`, the deel's colour.
 */
export function withDeelTrim(spec: GarmentSpec, choice: Partial<DeelTrims>, dyeHex: string): GarmentSpec {
  const pieces = spec.prints?.pieces, standOut = contrastingHex(dyeHex);
  let next = spec;
  if (choice.edging) next = withTrimDyes(next, { trimHex: choice.edging === "contrast" ? (pieces?.deelCollarEdging?.hex ?? standOut) : null });
  if (choice.knots) next = { ...next, style: { ...next.style, deelButtons: choice.knots === "none" ? "none" : undefined } };
  if (choice.cuff) {
    next = { ...next, style: { ...next.style, deelCuff: choice.cuff === "pointed" ? "pointed" : undefined } };
    const cuffHex = pieces?.deelSleeveFacing?.hex ?? pieces?.deelCuff?.hex;
    if (choice.cuff !== "pointed") next = withTrimDyes(next, { cuffHex: choice.cuff === "contrast" ? (cuffHex ?? standOut) : null });
  }
  return next;
}
