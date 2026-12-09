import type { BodyModel } from "@/types/body";
import { composeBody } from "./composeBody";
import { girthAt } from "./girthAt";
import { jointHeight } from "./jointHeight";
import { shapeWeights } from "./shapeWeights";
import { sliceBody } from "./sliceBody";

/** Search step (m). */
const STEP = 0.004;
/** The natural waist lies between the top of the pelvis and the lower ribs; the hip line between hip joint and knee. */
const WAIST_SPAN = ["joint-spine-4", "joint-spine-2"] as const;
const HIP_SPAN = ["joint-l-upper-leg", "joint-l-knee"] as const;

type Shares = { waist: number; hip: number };
const known = new WeakMap<BodyModel, Shares>();

/**
 * Where the natural waist and the hip line lie on the skeleton, as shares of a bone span, read once on the model's
 * average body by tape (waist the narrowest torso girth between 56 % and 68 % of stature, hip the fullest girth round
 * the seat between crotch and waist). Bones do not move when a belly grows, so these levels stay anatomical on any
 * body shape, as ISO 8559-1 places them.
 */
function sharesOf(model: BodyModel, torso: Uint16Array, seat: Uint16Array): Shares {
  const cached = known.get(model);
  if (cached) return cached;
  // The average body (average build and height), which every fit starts from; the raw base mesh is not it.
  const base = composeBody(model, shapeWeights({ muscle: 0.5, weight: 0.5, height: 0.5, measures: {} }));
  let floorY = Infinity, crownY = -Infinity;
  for (let v = 0; v < model.bodyVertexCount; v++) { floorY = Math.min(floorY, base[v * 3 + 1]); crownY = Math.max(crownY, base[v * 3 + 1]); }
  const at = (share: number) => floorY + share * (crownY - floorY);
  const extreme = (triangles: Uint16Array, from: number, to: number, better: (a: number, b: number) => boolean) => {
    let bestY = from, best = NaN;
    for (let y = from; y <= to; y += STEP) {
      const girth = girthAt(base, triangles, y);
      if (girth > 0 && (Number.isNaN(best) || better(girth, best))) { best = girth; bestY = y; }
    }
    return bestY;
  };
  const waistY = extreme(torso, at(0.56), at(0.68), (a, b) => a < b);
  let crotchY = at(0.4);
  while (crotchY < waistY && sliceBody(base, seat, crotchY).loops.length !== 1) crotchY += STEP;
  const hipY = extreme(seat, crotchY + STEP, waistY - 0.05, (a, b) => a > b);
  const share = (y: number, [from, to]: readonly [string, string]) => {
    const low = jointHeight(model, base, from);
    return (y - low) / (jointHeight(model, base, to) - low);
  };
  const shares = { waist: share(waistY, WAIST_SPAN), hip: share(hipY, HIP_SPAN) };
  known.set(model, shares);
  return shares;
}

/** Heights (m) of the natural waist and the hip line on a composed body, placed by its skeleton. */
export function anatomicalLevels(model: BodyModel, positions: Float64Array, tape: { torso: Uint16Array; seat: Uint16Array }) {
  const shares = sharesOf(model, tape.torso, tape.seat);
  const level = (share: number, [from, to]: readonly [string, string]) => {
    const low = jointHeight(model, positions, from);
    return low + share * (jointHeight(model, positions, to) - low);
  };
  return { waistY: level(shares.waist, WAIST_SPAN), hipY: level(shares.hip, HIP_SPAN) };
}
