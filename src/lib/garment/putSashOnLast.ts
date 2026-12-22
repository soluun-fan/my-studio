import { convexHull } from "@/lib/body/convexHull";
import { wrapBelt } from "@/lib/drape/wrapBelt";
import type { ClothLimb } from "@/types/cloth";
import type { DrapeMesh, DrapeState } from "@/types/drape";
import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/** How far (m) out from the garment the sash waits while it falls, clear of the sleeves hanging at its sides. */
const WAITS_OUT_M = 0.3;
/** When (simulated s) it is drawn in: the arms are in their pose by 0.8 s, and the garment hangs still. */
const DRAWN_IN_AT_S = 1;
/** How fast (m/s) it is drawn in. */
const DRAWS_IN_M_PER_S = 0.7;

/** How far (m) round the points go, seen from above. */
function roundOf(p: Float64Array, points: Uint32Array): number {
  const hull = convexHull(Array.from(points).flatMap((v) => [p[v * 3], p[v * 3 + 2]]));
  return hull.reduce((sum, [ax, az], k) => { const [bx, bz] = hull[(k + 1) % hull.length]; return sum + Math.hypot(bx - ax, bz - az); }, 0);
}

/**
 * On a mannequin whose arms stop above the sash (a dress form's end above the elbow) its sleeves are empty there and hang against
 * the body, so the sash is put on as a dresser would: last, once the garment hangs still, laid loose round it and drawn in over the
 * sleeves, which it ties in with the rest (held under it, not on its face as sleeves with arms in them are, `pieceContactSlots` 2).
 * Tied from the start, the sleeves came down through it as the arms moved into their pose. Returns what to do at each moment, or
 * nothing when the arms reach below the sash.
 */
export function putSashOnLast(design: GarmentDesign, cut: CutGarment, mesh: DrapeMesh, state: DrapeState, limbs: readonly ClothLimb[]) {
  const flags = mesh.contactLayers?.belt, belts = state.belts;
  if (!belts || !flags) return undefined;
  const p = state.positions, armEnd = limbs.length ? Math.min(...limbs.flatMap(({ ay, by }) => [ay, by])) : Infinity;
  const sleeves = design.pieces.flatMap((piece, k) => (piece.placement.round.startsWith("arm") ? Array.from(cut.panels[k].particleOf) : []));
  const isEmpty = belts.some((belt) => Array.from(belt.points).every((v) => p[v * 3 + 1] < armEnd));
  if (!sleeves.length || !isEmpty) return undefined;
  for (const v of sleeves) flags[v] = 0;
  const place = (loose: number) => belts.forEach((belt) => {
    belt.loose = loose;
    wrapBelt(p, belt);
    for (const v of belt.points) for (let axis = v * 3; axis < v * 3 + 3; axis++) state.previous[axis] = p[axis];
  });
  // Its ends hang still from the knot, moved with it as one: dragged in as cloth they went through the sleeves, and let go once it
  // was tied, their top edges, pulled out of shape as it went round more, snapped back and tore loose.
  const ends = design.pieces.flatMap((piece, k) => (piece.placement.hangsFrom ? Array.from(cut.panels[k].particleOf) : [])).filter((v) => state.inverseMass[v] > 0);
  const riders = belts.flatMap((belt) => Array.from(belt.points).filter((_, k) => belt.out?.[k]));
  const knotAt = () => [0, 1, 2].map((axis) => riders.reduce((sum, v) => sum + p[v * 3 + axis], 0) / (riders.length || 1));
  for (const v of ends) state.inverseMass[v] = 0;
  let knot = knotAt();
  const carryEnds = () => {
    const now = knotAt();
    for (const v of ends) for (let axis = 0; axis < 3; axis++) { p[v * 3 + axis] += now[axis] - knot[axis]; state.previous[v * 3 + axis] = p[v * 3 + axis]; }
    knot = now;
  };
  place(WAITS_OUT_M);
  carryEnds();
  let isOn = false;
  return (elapsed: number) => {
    carryEnds();
    if (isOn) return;
    if (elapsed < DRAWN_IN_AT_S) return;
    // The sleeves at its height are gone round with the garment from now on, and it is as long as that takes: tied over them, a sash is.
    if (!belts[0].under.includes(sleeves[0])) belts.forEach((belt) => { belt.under = Uint32Array.from(new Set([...belt.under, ...sleeves])); belt.longest = Infinity; });
    const loose = Math.max(0, WAITS_OUT_M - (elapsed - DRAWN_IN_AT_S) * DRAWS_IN_M_PER_S);
    belts.forEach((belt) => { belt.loose = loose; });
    isOn = loose === 0;
    // Drawn in, it holds that length.
    if (!isOn) return;
    belts.forEach((belt) => { belt.longest = roundOf(p, belt.points); });
  };
}
