import type { BodyLandmarks, BodyMeasurements, BodyModel } from "@/types/body";
import { anatomicalLevels } from "./anatomicalLevels";
import { girthAt } from "./girthAt";
import { sliceBody } from "./sliceBody";

/** Search step (m) for the fullest and narrowest girths. */
const STEP = 0.004;
/** Bust search ends this far below the armpit, where the tape still clears the arm's root. */
const BELOW_ARMPIT = 0.015;
/**
 * The natural waist and the hip line are searched this far (m) above and below their anatomical levels: the waist
 * over about the span from pelvis top to lower ribs (a filled-in waist lets the narrowest point drift some 5 cm; a
 * round belly sent it 11 cm up, under the bust).
 */
const WAIST_REACH = 0.06;
const HIP_REACH = 0.05;

export type BodyTape = { torso: Uint16Array; seat: Uint16Array; /** The left arm, for its upper-arm girth. */ arm: Uint16Array };

/** Lowest point where an arm meets the torso: the armpit. */
function armpitHeight(model: BodyModel, positions: Float64Array) {
  const { triangles, region, regions } = model;
  const torso = regions.indexOf("torso"), arms = [regions.indexOf("armLeft"), regions.indexOf("armRight")];
  let lowest = Infinity;
  for (let t = 0; t < triangles.length; t += 3) {
    const corners = [triangles[t], triangles[t + 1], triangles[t + 2]];
    if (!corners.some((c) => region[c] === torso) || !corners.some((c) => arms.includes(region[c]))) continue;
    for (const c of corners) lowest = Math.min(lowest, positions[c * 3 + 1]);
  }
  return lowest;
}

/** Crotch: the lowest height where the seat's cut is one loop instead of two legs. */
function crotchHeight(positions: Float64Array, seat: Uint16Array, from: number, to: number) {
  for (let y = from; y < to; y += STEP) if (sliceBody(positions, seat, y).loops.length === 1) return y;
  return from;
}

/**
 * Measures a composed body like a tape measure (ISO 8559-1): height from floor to crown; waist the narrowest torso
 * girth near the natural waistline, which the skeleton places between the lower ribs and the top of the pelvis (so a
 * round belly cannot move it up under the bust); hip the fullest girth round the seat (torso and legs) near the hip
 * line, which the skeleton places a share of the way from hip joint to knee (so a belly is not taken for the seat);
 * bust or chest the fullest torso girth below the armpit. `tape` holds the torso triangles (arms left out) and the
 * seat triangles (torso and legs).
 */
export function measureBody(model: BodyModel, positions: Float64Array, tape: BodyTape): { measurements: BodyMeasurements; landmarks: BodyLandmarks } {
  let floorY = Infinity, crownY = -Infinity;
  for (let v = 0; v < model.bodyVertexCount; v++) { floorY = Math.min(floorY, positions[v * 3 + 1]); crownY = Math.max(crownY, positions[v * 3 + 1]); }
  const stature = crownY - floorY;
  const at = (share: number) => floorY + share * stature;
  // Searched on a fixed grid from `from`, only heights inside `within` count: the old search, kept bit for bit wherever
  // its extreme already lay there.
  const extreme = (triangles: Uint16Array, from: number, to: number, pick: (a: number, b: number) => boolean, within = [from, to]): { y: number; girth: number } => {
    let bestY = NaN, best = 0;
    for (let y = from; y <= to; y += STEP) {
      if (y < within[0] || y > within[1]) continue;
      const girth = girthAt(positions, triangles, y);
      if (Number.isNaN(bestY) || (girth > 0 && pick(girth, best))) { best = girth; bestY = y; }
    }
    // A window outside the range (a body far from any the model has): the plain search.
    return Number.isNaN(bestY) && within[0] !== from ? extreme(triangles, from, to, pick) : { y: bestY, girth: best };
  };
  const armpitY = armpitHeight(model, positions);
  const natural = anatomicalLevels(model, positions, tape);
  const waist = extreme(tape.torso, at(0.56), at(0.68), (a, b) => a < b || b === 0, [natural.waistY - WAIST_REACH, natural.waistY + WAIST_REACH]);
  const crotchY = crotchHeight(positions, tape.seat, at(0.4), waist.y);
  const hip = extreme(tape.seat, crotchY + STEP, waist.y - 0.05, (a, b) => a > b, [natural.hipY - HIP_REACH, natural.hipY + HIP_REACH]);
  const bust = extreme(tape.torso, waist.y + 0.05, armpitY - BELOW_ARMPIT, (a, b) => a > b);
  return {
    measurements: { height: stature * 100, bust: bust.girth * 100, waist: waist.girth * 100, hip: hip.girth * 100 },
    landmarks: { floorY, armpitY, bustY: bust.y, waistY: waist.y, hipY: hip.y, crotchY },
  };
}
