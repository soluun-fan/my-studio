import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { HEAD_GIRTH_CM } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { draftPattern } from "./draftPattern";
import { garmentKind } from "./garmentKind";

/** The spec with `backZip` taken out, the same object when it had none. */
function withoutZip(spec: GarmentSpec): GarmentSpec {
  if (spec.style.backZip === undefined) return spec;
  const style = { ...spec.style };
  delete style.backZip;
  return { ...spec, style };
}

/**
 * The spec as it can be sewn in `fabric` (P2.2): a woven tee or dress whose neck opening is smaller than the head (the
 * studio's neck check, `patternChecks`) gets a zip at centre back, so it can be pulled on; any other garment has none. A knit
 * stretches over the head and a collar already opens at the front, so those keep their spec as it was (the same object:
 * nothing redrapes); a dress's off-the-shoulder top passes the measure. Decided again on every change, never kept by hand.
 */
export function withHeadOpening(spec: GarmentSpec, fabric: FabricId): GarmentSpec {
  const plain = withoutZip(spec);
  const kind = garmentKind(plain);
  // A raglan's band is sewn over its sleeve tops (E1), which the zip's open band does not follow yet: it keeps the head warning only.
  const isOpen = plain.style.collar || plain.isDrawnOnly || plain.style.sleeveStyle === "raglan";
  if (FABRIC_PRESETS[fabric].construction === "knit" || (kind !== "tee" && kind !== "dress") || isOpen) return plain;
  const { neckbandLength, necklineLength } = draftPattern(plain);
  if (necklineLength <= 0 || Math.min(neckbandLength, necklineLength) >= HEAD_GIRTH_CM) return plain;
  return spec.style.backZip ? spec : { ...plain, style: { ...plain.style, backZip: true } };
}
