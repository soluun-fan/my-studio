import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import type { GarmentDesign } from "@/types/garment";
import type { ClothLayers, PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/** Thickest extra contact thickness a piece may have (mm), as `pieceContactsSchema` allows. */
const THICKEST_MM = 5;
/**
 * Layer of a hand-drawn piece with none of its own: one out from the drafted pieces, as `freeGarmentPieces` lays it, so a drawn
 * top over the drafted tee stays outside it rather than passing through.
 */
const DRAWN_LAYER = 1;

/**
 * Each particle's layer and extra contact thickness (plan D3) from the pieces' settings: a seam point shared by two pieces
 * takes the higher layer and the thicker piece, so the seam itself is never held apart from either side. A drawn piece with
 * no layer of its own is on `DRAWN_LAYER`. Nothing when no piece has a layer or a thickness and none is drawn, so the solver
 * works exactly as before.
 */
export function pieceContactSlots(design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts): ClothLayers | undefined {
  const levelOf = (id: GarmentDesign["pieces"][number]["pieceId"]) => contacts?.[id]?.layer ?? (isFreePieceId(id) ? DRAWN_LAYER : 0);
  const used = design.pieces.some((piece) => Boolean(levelOf(piece.pieceId)) || Boolean(contacts?.[piece.pieceId]?.thicknessMm));
  if (!used) return undefined;
  const layer = new Int8Array(cut.sewnCount), extra = new Float64Array(cut.sewnCount);
  design.pieces.forEach((piece, k) => {
    const own = contacts?.[piece.pieceId];
    const level = Math.round(levelOf(piece.pieceId)), thickness = Math.min(THICKEST_MM, Math.max(0, own?.thicknessMm ?? 0)) / 1000;
    if (!level && !thickness) return;
    for (const particle of cut.panels[k].particleOf) {
      layer[particle] = Math.max(layer[particle], level);
      extra[particle] = Math.max(extra[particle], thickness);
    }
  });
  return { layer, extra };
}
