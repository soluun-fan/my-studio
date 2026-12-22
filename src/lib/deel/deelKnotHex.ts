import { Color } from "three";
import type { FabricDye } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { DEEL_KNOT_DISPLAY } from "./deelKnotDisplay";

/**
 * The colour a deel's knot buttons and loops are drawn in (display, D-77): the edging's when it is another colour (the tubing is cut
 * from the edging cloth), else brass on a satin or brocade deel (gilt knots), else the cloth's own, darker, so they read against it.
 */
export function deelKnotHex(spec: GarmentSpec, dye: FabricDye, isGlossy: boolean): string {
  // Their own colour first (Parts & colours: the tubing, `deelButtonStrip`, D-80).
  const own = spec.prints?.pieces?.deelButtonStrip?.hex;
  if (own) return own;
  const edging = spec.prints?.pieces?.deelOpeningEdging?.hex ?? spec.prints?.pieces?.deelCollarEdging?.hex;
  if (edging) return edging;
  if (isGlossy || dye.print === "brocade") return DEEL_KNOT_DISPLAY.brassHex;
  return `#${new Color(dye.hex).multiplyScalar(DEEL_KNOT_DISPLAY.shade).getHexString()}`;
}
