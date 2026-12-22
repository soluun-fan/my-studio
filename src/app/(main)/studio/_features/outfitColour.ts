import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

/** Colours of garments worn underneath, by kind, apart from the garment edited: indigo trousers, a black skirt, an off-white tee, a wine dress. */
const COLOURS: Record<GarmentKind, string> = { pants: "#2f4a72", skirt: "#232323", tee: "#d9d4c7", dress: "#6e2a36", deel: "#2f6b4f", jacket: "#3b4252", vest: "#b0566e" };

/** The colour an outfit garment is shown in. */
export function outfitColour(spec: GarmentSpec): string {
  return COLOURS[garmentKind(spec)];
}
