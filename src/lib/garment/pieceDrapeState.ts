import { createDrapeState } from "@/lib/drape/createDrapeState";
import { solidPieceOf } from "@/lib/drape/solidPieceOf";
import type { DrapeMesh } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";
import { hangSashEnds } from "./hangSashEnds";
import { tautBelts } from "./tautBelts";
import { pieceElastic } from "./pieceElastic";
import { pieceTacks } from "./pieceTacks";
import { piecePressure } from "./piecePressure";
import { drapeFriction } from "@/lib/drape/drapeFriction";
import { hingeBuckling } from "@/lib/drape/hingeBuckling";
import { joinTackChains } from "@/lib/drape/joinTackChains";
import { wrapBelt } from "@/lib/drape/wrapBelt";
import { zipperTacks } from "@/lib/trims/zipperTacks";
import type { DraftedPattern } from "@/types/pattern";
import type { DrapeTrims } from "@/types/drapeTrims";

/**
 * The drape state of a sewn garment with its piece states (plan D2): frozen pieces (CLO's Freeze) held where they are, with no
 * mass to move, so they neither fall nor give, while the rest of the cloth still meets them (a seam point of a frozen piece is
 * held with it); solid pieces (CLO's Solidify) keep the shape they have at `at` (the mesh as laid, when not given) as one body; pieces with pressure (D7) push out along their face.
 * Zippers zipped up (G2, `trims`, on the drafted `pattern`) are held as tacks after D8's.
 */
export function pieceDrapeState(mesh: DrapeMesh, main: FabricPreset, design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts, at?: Float64Array, trims?: DrapeTrims, pattern?: DraftedPattern) {
  const state = createDrapeState(mesh, main);
  const stateOf = (k: number) => contacts?.[design.pieces[k].pieceId]?.state;
  design.pieces.forEach((piece, k) => {
    if (stateOf(k) !== "frozen") return;
    for (const particle of cut.panels[k].particleOf) state.inverseMass[particle] = 0;
  });
  // A belt tied over it is a taut band, not cloth that gives: wrapped round the garment from the start, and again as that moves.
  state.belts = tautBelts(design, cut);
  for (const belt of state.belts ?? []) {
    for (const particle of belt.points) state.inverseMass[particle] = 0;
    wrapBelt(state.positions, belt);
    for (const particle of belt.points) for (let axis = particle * 3; axis < particle * 3 + 3; axis++) state.previous[axis] = state.positions[axis];
  }
  const solids = design.pieces.flatMap((piece, k) => (stateOf(k) === "solid" ? [solidPieceOf(cut.panels[k].particleOf, at ?? state.positions, state.inverseMass)] : []));
  // Always set, so the live cloth's `Object.assign` also clears solids that are solid no longer.
  state.solids = solids.length ? solids : undefined;
  state.pressure = piecePressure(state, design, cut, contacts);
  state.friction = drapeFriction(mesh, main, state.inverseMass.length);
  state.elastic = pieceElastic(design, cut, contacts);
  state.hinges.buckle = hingeBuckling(mesh, main, state.hinges);
  const zipped = trims?.zippers?.length && pattern ? zipperTacks(design, cut, at ?? state.positions, pattern, trims.zippers) : undefined;
  state.tacks = joinTackChains(pieceTacks(design, cut, at ?? state.positions, contacts), zipped);
  // A sash's ends hang from its knot.
  if (state.belts) hangSashEnds(design, cut, state);
  return state;
}
