import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { KIND_PHOTO_LENGTHS_CM } from "@/lib/pattern/kindPhotoLengths";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import type { Fit, GarmentSpec } from "@/types/pattern";
import type { LowerFit, LowerKind, PhotoLower } from "@/types/photoLower";

/** The cloth each starts in: jeans and shorts in denim (as the old Underneath trousers), other trousers and skirts in wool. */
const FABRIC_OF: Record<LowerKind, FabricId> = { jeans: "denim", shorts: "denim", trousers: "wool", skirt: "wool" };
const FIT_OF: Record<LowerFit, Fit> = { slim: "slim", regular: "regular", wide: "oversized" };
/** Trousers' legs (D-56): tapered when slim, wide when wide, as drafted (straight) otherwise. */
const LEG_OF = { slim: "tapered", wide: "wide" } as const;

/**
 * The garment a photo showed below the top as a garment of the outfit (D-65), worn under the edited one: trousers or a skirt
 * drafted to the edited garment's body measurements in the fit and named length read, in the colour measured (else its kind's).
 */
export function lowerOutfitGarment(lower: PhotoLower, edited: GarmentSpec): OutfitGarment {
  const kind = lower.kind === "skirt" ? "skirt" : "pants";
  const drafted = applyGarmentKind({ ...DEFAULT_SPEC, measurements: { ...edited.measurements } }, kind);
  const leg = kind === "pants" && lower.fit !== "regular" ? { legShape: LEG_OF[lower.fit] } : {};
  const spec: GarmentSpec = {
    ...drafted,
    style: { ...drafted.style, fit: FIT_OF[lower.fit], ...leg },
    measurements: { ...drafted.measurements, length: KIND_PHOTO_LENGTHS_CM[kind][lower.length] },
  };
  return { spec, fabric: FABRIC_OF[lower.kind], ...(lower.hex && { hex: lower.hex }) };
}
