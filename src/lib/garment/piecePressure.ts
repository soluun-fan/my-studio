import type { DrapeState } from "@/types/drape";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/** Pressure (Pa) on each grain triangle of a drape state from the pieces' `pressurePa` (D7); undefined when no piece has any. */
export function piecePressure(state: DrapeState, design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts): Float32Array | undefined {
  const pressed = design.pieces.flatMap((piece, k) => {
    const pressurePa = contacts?.[piece.pieceId]?.pressurePa ?? 0;
    return pressurePa > 0 ? [{ pressurePa, particles: new Set(cut.panels[k].particleOf) }] : [];
  });
  if (!pressed.length) return undefined;
  const { triangles } = state.grain;
  const pressure = new Float32Array(triangles.length / 3);
  for (let t = 0; t < pressure.length; t++) {
    const corners = [triangles[t * 3], triangles[t * 3 + 1], triangles[t * 3 + 2]];
    const piece = pressed.find(({ particles }) => corners.every((v) => particles.has(v)));
    if (piece) pressure[t] = piece.pressurePa;
  }
  return pressure;
}
