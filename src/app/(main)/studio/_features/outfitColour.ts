import { garmentKind } from "@/lib/pattern/garmentKind";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentKind } from "@/types/pattern";

/** Colours of garments worn underneath, by kind, apart from the garment edited: indigo trousers, a black skirt, an off-white tee, a wine dress. */
const COLOURS: Record<GarmentKind, string> = { pants: "#2f4a72", skirt: "#232323", tee: "#d9d4c7", dress: "#6e2a36", deel: "#2f6b4f", jacket: "#3b4252", vest: "#b0566e" };

/** The colour an outfit garment is shown in: its own (as a photo showed it), else its kind's. */
export function outfitColour({ spec, hex }: Pick<OutfitGarment, "spec" | "hex">): string {
  return hex ?? COLOURS[garmentKind(spec)];
}
