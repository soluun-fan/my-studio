import { garmentKind } from "@/lib/pattern/garmentKind";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";

/** What the try-on check can change in the drafted garment and its look, in the order the studio lists them. */
export type TryOnField = "garment" | "fit" | "neckline" | "skirt" | "sleeve" | "length" | "fabric" | "print";
type Worn = { spec: GarmentSpec; reading: TeePhotoReading };

const FIELDS: TryOnField[] = ["garment", "fit", "neckline", "skirt", "sleeve", "length", "fabric", "print"];
const valueOf = ({ spec, reading }: Worn, field: TryOnField): string | number => {
  if (field === "garment") return garmentKind(spec);
  if (field === "fit" || field === "neckline") return spec.style[field];
  if (field === "skirt") return spec.style.skirt ?? "straight";
  if (field === "sleeve" || field === "length") return spec.measurements[field];
  return reading[field].value;
};

/**
 * Which parts of the garment the try-on check changed: compared on the drafted garments (and the cloth), not on the readings, so a
 * changed answer that drafts the same garment (a "tank top" that Uran can only draft as a tee) is not reported as a correction.
 */
export function tryOnChanges(first: Worn, checked: Worn): TryOnField[] {
  return FIELDS.filter((field) => valueOf(first, field) !== valueOf(checked, field));
}
