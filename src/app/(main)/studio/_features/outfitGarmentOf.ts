import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

/** The cloth a garment added to an outfit starts in: denim trousers, a wool skirt, a jersey tee, a poplin dress. */
const FIRST_FABRIC: Record<GarmentKind, FabricId> = { pants: "denim", skirt: "wool", tee: "jersey", dress: "poplin", deel: "poplin", jacket: "denim" };

/** A new garment of `kind` for the outfit, in the wearer's size (taken from the garment being edited), as drafted. */
export function outfitGarmentOf(kind: GarmentKind, edited: GarmentSpec): OutfitGarment {
  const spec = applyGarmentKind({ ...edited, pointMoves: undefined, outlineEdits: undefined, pieceScales: undefined, freePieces: undefined }, kind);
  return { spec, fabric: FIRST_FABRIC[kind] };
}
