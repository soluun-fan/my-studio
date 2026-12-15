import { UNDER_GARMENTS } from "@/lib/garment/underGarments";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { UnderKind } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";

/** The cloth and colour of the garment the old "Underneath" pick puts under a top. */
export function underLook(spec: GarmentSpec) {
  return UNDER_GARMENTS[garmentKind(spec) as UnderKind] ?? UNDER_GARMENTS.pants;
}
