import { garmentKind } from "@/lib/pattern/garmentKind";
import type { OutfitGarment } from "@/types/outfit";

/**
 * The outfit's one garment when it is trousers or a skirt worn under the edited garment (as a photo puts on below a top), whose
 * kind the 3D Underneath picker then shows and changes; null for any other outfit.
 */
export function outfitLowerOf(dressed: OutfitGarment[] | undefined): { garment: OutfitGarment; kind: "pants" | "skirt" } | null {
  const only = dressed?.length === 1 ? dressed[0] : null, kind = only && garmentKind(only.spec);
  return only && !only.isOver && (kind === "pants" || kind === "skirt") ? { garment: only, kind } : null;
}
