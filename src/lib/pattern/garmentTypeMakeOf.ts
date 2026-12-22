import type { GarmentType, GarmentTypeMake } from "@/types/garmentType";
import { GARMENT_TYPE_MAKES } from "./garmentTypeMakes";

/** How a garment type is made (D-88); null without a type, for a garment no listed type names ("other_clothing") and for no garment. */
export function garmentTypeMakeOf(type: GarmentType | undefined): GarmentTypeMake | null {
  if (!type || type === "other_clothing" || type === "not_clothing") return null;
  return GARMENT_TYPE_MAKES[type];
}
