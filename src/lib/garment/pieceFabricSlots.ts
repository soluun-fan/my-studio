import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { DrapeMesh, PieceFabrics } from "@/types/drape";
import type { FabricId, FabricPreset } from "@/types/fabric";
import type { GarmentDesign } from "@/types/garment";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import type { ClothPieceId } from "@/types/freePiece";
import type { CutGarment } from "./cutGarment";

/**
 * Which fabric each particle of the sewn garment is cut from (CLO's fabric per pattern piece): slot 0 is the garment's own fabric,
 * then one slot per other fabric used. A seam point shared by two pieces takes the fabric of the last piece listed. Nothing when
 * every piece is cut from the garment's fabric, so the solver works exactly as for one fabric. A piece drawn by hand is cut from
 * the garment's fabric until it can be given its own.
 */
export function pieceFabricSlots(design: GarmentDesign, cut: CutGarment, main: FabricPreset, pieces?: PieceFabrics): Pick<DrapeMesh, "fabrics" | "cloth"> {
  const fabricOf = (id: ClothPieceId) => (isFreePieceId(id) ? undefined : pieces?.[id]);
  const others = [...new Set(design.pieces.map((piece) => fabricOf(piece.pieceId)).filter((id): id is FabricId => id !== undefined))];
  if (others.length === 0) return {};
  const cloth = new Uint8Array(cut.sewnCount);
  design.pieces.forEach((piece, k) => {
    const own = fabricOf(piece.pieceId);
    if (!own) return;
    const slot = others.indexOf(own) + 1;
    for (const particle of cut.panels[k].particleOf) cloth[particle] = slot;
  });
  return { fabrics: [main, ...others.map((id) => FABRIC_PRESETS[id])], cloth };
}
