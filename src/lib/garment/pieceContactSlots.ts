import type { GarmentDesign } from "@/types/garment";
import type { ClothLayers, PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/** Thickest extra contact thickness a piece may have (mm), as `pieceContactsSchema` allows. */
const THICKEST_MM = 5;

/**
 * Each particle's layer and extra contact thickness (plan D3) from the pieces' settings: a seam point shared by two pieces
 * takes the higher layer and the thicker piece, so the seam itself is never held apart from either side. Nothing when no
 * piece has a layer or a thickness, so the solver works exactly as before.
 */
export function pieceContactSlots(design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts): ClothLayers | undefined {
  const used = design.pieces.some((piece) => {
    const own = contacts?.[piece.pieceId];
    return Boolean(own?.layer) || Boolean(own?.thicknessMm);
  });
  if (!used) return undefined;
  const layer = new Int8Array(cut.sewnCount), extra = new Float64Array(cut.sewnCount);
  design.pieces.forEach((piece, k) => {
    const own = contacts?.[piece.pieceId];
    if (!own) return;
    const level = Math.round(own.layer ?? 0), thickness = Math.min(THICKEST_MM, Math.max(0, own.thicknessMm ?? 0)) / 1000;
    for (const particle of cut.panels[k].particleOf) {
      layer[particle] = Math.max(layer[particle], level);
      extra[particle] = Math.max(extra[particle], thickness);
    }
  });
  return { layer, extra };
}
