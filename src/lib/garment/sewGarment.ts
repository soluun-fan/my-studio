import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import type { DrapeState, WornCloth } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { CutGarment } from "./cutGarment";
import { clothOf } from "./clothOf";
import { pieceContactSlots } from "./pieceContactSlots";

/** While pieces are only held by threads they weigh little, so they are drawn together rather than dropped. */
const WEIGHT_WHILE_SEWN = 0.1;
/** A waistband is held level at the waist while the rest is drawn up to it: it yields this much less to the threads. */
const BAND_HOLD = 50;

/**
 * The loose pieces where their points are now (`loose`), with a thread across every seam, ready to be drawn together by
 * `stepDrape` in `seconds`. `isGathering`: the cloth is drawn in where a belt goes round it (`drawnInShare`), without weight meanwhile. Pieces not `isUsed` wait where they are, unsewn.
 * `isThreadSewn`: only those threads (by their index in `cut.threads`) pull, for a garment sewn seam by seam (`GarmentDesign.sewing`).
 */
export function sewGarment(
  design: GarmentDesign, cut: CutGarment, loose: Float64Array, fabric: FabricId, seconds: number, isUsed: (piece: GarmentPiece) => boolean, worn?: WornCloth, isGathering = false,
  isThreadSewn: (thread: number) => boolean = () => true,
): DrapeState {
  const mesh = { ...clothOf(design, cut, loose, false, isUsed, isGathering), worn, contactLayers: pieceContactSlots(design, cut, undefined, false) };
  const state = createDrapeState(mesh, FABRIC_PRESETS[fabric], cut.threads);
  const inverseMass = state.inverseMass.map((w, v) => (mesh.isElastic?.[v] ? w / BAND_HOLD : w));
  const isSewn = cut.threads.a.map((from, s) => (inverseMass[from] > 0 && inverseMass[cut.threads.b[s]] > 0 && isThreadSewn(s) ? 1 : 0));
  const a = cut.threads.a.filter((_, s) => isSewn[s]), b = cut.threads.b.filter((_, s) => isSewn[s]);
  const start = Float64Array.from(a, (from, s) => Math.hypot(...[0, 1, 2].map((axis) => loose[from * 3 + axis] - loose[b[s] * 3 + axis])));
  // Nothing hangs from the shoulders or waist yet.
  const free = Uint32Array.from(state.tethers.anchor, (_, v) => v);
  return { ...state, inverseMass, grip: state.grip.fill(1), tethers: { ...state.tethers, anchor: free }, threads: { a, b, start, reach: start.slice(), seconds }, weight: isGathering ? 0 : WEIGHT_WHILE_SEWN, ...(isGathering ? { drawSeconds: seconds } : {}) };
}
