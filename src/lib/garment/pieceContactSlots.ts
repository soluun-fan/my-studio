import type { GarmentDesign } from "@/types/garment";
import type { ClothLayers, PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/** Thickest extra contact thickness a piece may have (mm), as `pieceContactsSchema` allows. */
const THICKEST_MM = 5;

/**
 * Each particle's layer and extra contact thickness (plan D3) from the pieces' settings: a seam point shared by two pieces
 * takes the higher layer and the thicker piece, so the seam itself is never held apart from either side. Nothing when no
 * piece has a layer or a thickness, so the solver works exactly as before. Not `isSewn`: for the loose points, while it is being sewn.
 */
export function pieceContactSlots(design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts, isSewn = true): ClothLayers | undefined {
  const used = design.pieces.some((piece) => {
    const own = contacts?.[piece.pieceId];
    return Boolean(piece.placement.isOver) || Boolean(piece.placement.hangsFrom) || Boolean(own?.layer) || Boolean(own?.thicknessMm);
  });
  if (!used) return undefined;
  const count = isSewn ? cut.sewnCount : cut.looseCount;
  const layer = new Int8Array(count), extra = new Float64Array(count), belt = new Uint8Array(count);
  const hasBelt = design.pieces.some(({ placement }) => placement.isOver);
  design.pieces.forEach((piece, k) => {
    const own = contacts?.[piece.pieceId];
    // A belt tied over the garment (`isOver`) is a layer out from it unless its own setting says otherwise, and its ends with it.
    const isArm = hasBelt && piece.placement.round.startsWith("arm"), level = Math.round(own?.layer ?? (piece.placement.isOver ? 1 : piece.placement.hangsFrom ? 1 : 0)), thickness = Math.min(THICKEST_MM, Math.max(0, own?.thicknessMm ?? 0)) / 1000;
    if (!level && !thickness && !isArm) return;
    const { particleOf } = cut.panels[k];
    for (let local = 0; local < particleOf.length; local++) {
      const particle = isSewn ? particleOf[local] : cut.first[k] + local;
      layer[particle] = Math.max(layer[particle], level);
      extra[particle] = Math.max(extra[particle], thickness);
      if (piece.placement.isOver) belt[particle] = 1;
      else if (isArm) belt[particle] = 2;
    }
  });
  return hasBelt ? { layer, extra, belt } : { layer, extra };
}
