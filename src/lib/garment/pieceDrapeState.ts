import { createDrapeState } from "@/lib/drape/createDrapeState";
import { solidPieceOf } from "@/lib/drape/solidPieceOf";
import type { DrapeMesh } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";
import { pieceElastic } from "./pieceElastic";
import { pieceTacks } from "./pieceTacks";
import { piecePressure } from "./piecePressure";
import { drapeFriction } from "@/lib/drape/drapeFriction";
import { hingeBuckling } from "@/lib/drape/hingeBuckling";
import { joinTackChains } from "@/lib/drape/joinTackChains";
import { trimTacks } from "@/lib/trims/trimTacks";
import { zipperTacks } from "@/lib/trims/zipperTacks";
import type { DraftedPattern } from "@/types/pattern";
import type { DrapeTrims } from "@/types/drapeTrims";

/**
 * The drape state of a sewn garment with its piece states (plan D2): frozen pieces (CLO's Freeze) held where they are, with no
 * mass to move, so they neither fall nor give, while the rest of the cloth still meets them (a seam point of a frozen piece is
 * held with it); solid pieces (CLO's Solidify) keep the shape they have at `at` (the mesh as laid, when not given) as one body; pieces with pressure (D7) push out along their face.
 * Buttons buttoned through their holes (G1, `trims`) and zippers zipped up (G2, on the drafted `pattern`) are held as tacks after D8's.
 */
export function pieceDrapeState(mesh: DrapeMesh, main: FabricPreset, design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts, at?: Float64Array, trims?: DrapeTrims, pattern?: DraftedPattern) {
  const state = createDrapeState(mesh, main);
  const stateOf = (k: number) => contacts?.[design.pieces[k].pieceId]?.state;
  design.pieces.forEach((piece, k) => {
    if (stateOf(k) !== "frozen") return;
    for (const particle of cut.panels[k].particleOf) state.inverseMass[particle] = 0;
  });
  const solids = design.pieces.flatMap((piece, k) => (stateOf(k) === "solid" ? [solidPieceOf(cut.panels[k].particleOf, at ?? state.positions, state.inverseMass)] : []));
  // Always set, so the live cloth's `Object.assign` also clears solids that are solid no longer.
  state.solids = solids.length ? solids : undefined;
  state.pressure = piecePressure(state, design, cut, contacts);
  state.friction = drapeFriction(mesh, main, state.inverseMass.length);
  state.elastic = pieceElastic(design, cut, contacts);
  state.hinges.buckle = hingeBuckling(mesh, main, state.hinges);
  const trimmed = trims?.buttons ? trimTacks(design, cut, at ?? state.positions, trims.buttons) : undefined;
  const zipped = trims?.zippers?.length && pattern ? zipperTacks(design, cut, at ?? state.positions, pattern, trims.zippers) : undefined;
  state.tacks = joinTackChains(joinTackChains(pieceTacks(design, cut, at ?? state.positions, contacts), trimmed), zipped);
  return state;
}
