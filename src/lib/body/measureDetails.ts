import type { AvatarDetail } from "@/types/garment3d";
import type { BodyLandmarks, BodyModel } from "@/types/body";
import { girthAcross } from "./girthAcross";
import { girthAt } from "./girthAt";
import { jointAt } from "./jointAt";
import { regionTriangles } from "./regionTriangles";

type Triple = [number, number, number];

/** Search step (m) for the fullest thigh. */
const STEP = 0.004;
/** The neck is measured this share of the way from its base joint to the head joint, square to the neck. */
const NECK_AT = 0.15;
/** Thigh searched from just under the crotch to this far (m) below it. */
const THIGH_REACH = 0.08;
/** The shoulder point is looked for this far (m) above the armpit and higher: the torso's outermost skin there. */
const ABOVE_ARMPIT = 0.06;
/** Half-width (m) of the strip down the middle of the back a back length is taped along, and the height of its steps. */
const MIDLINE = 0.015;
const BACK_STEP = 0.01;
/** Half-width (m) of the column over the shoulder point in which the top of the shoulder is looked for. */
const TIP_COLUMN = 0.015;

const triangleCache = new WeakMap<BodyModel, { neck: Uint16Array; leg: Uint16Array }>();
const distance = (a: Triple, b: Triple) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The shoulder point on one side (−1 right, 1 left), where a shoulder seam ends: the torso's outermost skin well above the armpit. */
function shoulderPoint(model: BodyModel, positions: Float64Array, side: 1 | -1, armpitY: number): Triple {
  const torso = model.regions.indexOf("torso");
  let best: Triple = [0, armpitY, 0];
  for (let v = 0; v < model.bodyVertexCount; v++) {
    const [x, y, z] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
    if (model.region[v] === torso && y > armpitY + ABOVE_ARMPIT && x * side > best[0] * side) best = [x, y, z];
  }
  return best;
}

/** The top of the shoulder over a shoulder point, where an arm length is taped from: the highest skin within a small column there. */
function shoulderTip(model: BodyModel, positions: Float64Array, [px, , pz]: Triple): Triple {
  let best: Triple = [px, -Infinity, pz];
  for (let v = 0; v < model.bodyVertexCount; v++) {
    const [x, y, z] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
    if (Math.abs(x - px) < TIP_COLUMN && Math.abs(z - pz) < TIP_COLUMN * 2 && y > best[1]) best = [x, y, z];
  }
  return best;
}

/**
 * A tape down the back from the nape (the top of the torso's skin on the back midline) to the waist: the hindmost point of the midline in
 * each step of height, joined up, so it follows the back's curve.
 */
function backLength(model: BodyModel, positions: Float64Array, behind: number, waistY: number): number {
  const torso = model.regions.indexOf("torso");
  const hindmost = new Map<number, Triple>();
  let napeY = waistY;
  for (let v = 0; v < model.bodyVertexCount; v++) {
    const [x, y, z] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
    if (model.region[v] !== torso || Math.abs(x) > MIDLINE || z > behind || y < waistY) continue;
    napeY = Math.max(napeY, y);
    const step = Math.floor((y - waistY) / BACK_STEP), known = hindmost.get(step);
    if (!known || z < known[2]) hindmost.set(step, [0, y, z]);
  }
  const profile = [...hindmost.entries()].sort(([a], [b]) => a - b).map(([, point]) => point);
  if (profile.length === 0) return 0;
  let length = profile[0][1] - waistY;
  for (let k = 1; k < profile.length; k++) length += distance(profile[k - 1], profile[k]);
  return length + napeY - profile[profile.length - 1][1];
}

/**
 * The avatar's detail measurements (cm), taken on a composed body much as ISO 8559-1 takes them: inseam floor to crotch; back length
 * down the back from the nape to the waist; shoulder width straight across between the two shoulder points; arm length from the
 * top of the shoulder by the elbow to the wrist; neck girth square to the neck; thigh the fullest girth just under the crotch. Upper arm is `measureUpperArm`.
 */
export function measureDetails(model: BodyModel, positions: Float64Array, { floorY, armpitY, waistY, crotchY }: BodyLandmarks): Record<Exclude<AvatarDetail, "upperArm">, number> {
  let tape = triangleCache.get(model);
  if (!tape) {
    tape = { neck: regionTriangles(model, ["neck"]), leg: regionTriangles(model, ["legLeft"]) };
    triangleCache.set(model, tape);
  }
  const joint = (bone: string) => jointAt(model, positions, bone);
  const [neckBase, head, elbow, wrist] = [joint("neck_01"), joint("head"), joint("lowerarm_l"), joint("hand_l")];
  const left = shoulderPoint(model, positions, 1, armpitY), right = shoulderPoint(model, positions, -1, armpitY);
  const neckAxis = [0, 1, 2].map((c) => head[c] - neckBase[c]) as Triple, neckLength = Math.hypot(...neckAxis);
  const neckMiddle = [0, 1, 2].map((c) => neckBase[c] + neckAxis[c] * NECK_AT) as Triple;
  let thigh = 0;
  for (let y = crotchY - STEP; y >= crotchY - THIGH_REACH; y -= STEP) thigh = Math.max(thigh, girthAt(positions, tape.leg, y));
  return {
    inseam: (crotchY - floorY) * 100,
    backLength: backLength(model, positions, neckBase[2], waistY) * 100,
    shoulder: Math.abs(left[0] - right[0]) * 100,
    armLength: (distance(shoulderTip(model, positions, left), elbow) + distance(elbow, wrist)) * 100,
    neck: girthAcross(positions, tape.neck, neckMiddle, neckAxis.map((value) => value / neckLength) as Triple) * 100,
    thigh: thigh * 100,
  };
}
