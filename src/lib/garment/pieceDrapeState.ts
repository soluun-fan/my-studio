import { createDrapeState } from "@/lib/drape/createDrapeState";
import type { DrapeMesh } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/**
 * The drape state of a sewn garment, with its frozen pieces (plan D2, CLO's Freeze) held where they are: no mass to move, so
 * they neither fall nor give, but the rest of the cloth still meets them. A seam point of a frozen piece is held with it.
 */
export function pieceDrapeState(mesh: DrapeMesh, main: FabricPreset, design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts) {
  const state = createDrapeState(mesh, main);
  design.pieces.forEach((piece, k) => {
    if (contacts?.[piece.pieceId]?.state !== "frozen") return;
    for (const particle of cut.panels[k].particleOf) state.inverseMass[particle] = 0;
  });
  return state;
}
