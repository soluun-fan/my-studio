// Reads MPFB2's "game engine" skeleton and skin weights (CC0): each body point's body part (for the tape measure and
// collision) and its four strongest bone weights (for posing), plus the bones placed by joint markers.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const REGIONS = ["torso", "neck", "head", "armLeft", "armRight", "legLeft", "legRight"];

function regionOf(bone) {
  if (bone === "neck_01") return 1;
  if (bone === "head") return 2;
  const side = bone.endsWith("_l") ? 0 : bone.endsWith("_r") ? 1 : -1;
  if (side >= 0 && /^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)/.test(bone)) return 3 + side;
  if (side >= 0 && /^(thigh|calf|foot|ball)/.test(bone)) return 5 + side;
  return 0;
}

export function readRig(data, keep, bodyCount) {
  const rig = JSON.parse(readFileSync(join(data, "rigs/standard/rig.game_engine.json"), "utf8"));
  const { weights } = JSON.parse(readFileSync(join(data, "rigs/standard/weights.game_engine.json"), "utf8"));
  const names = Object.keys(rig);
  const bones = names.map((name) => ({
    name, parent: rig[name].parent, head: rig[name].head.cube_name ?? null, tail: rig[name].tail.cube_name ?? null,
  }));
  const perPoint = Array.from({ length: bodyCount }, () => []);
  for (const [bone, list] of Object.entries(weights)) {
    for (const [vertex, weight] of list) {
      const local = keep.get(vertex);
      if (local !== undefined && local < bodyCount) perPoint[local].push([weight, names.indexOf(bone)]);
    }
  }
  const region = new Uint8Array(bodyCount);
  const boneIndex = new Uint8Array(bodyCount * 4);
  const boneWeight = new Uint8Array(bodyCount * 4);
  perPoint.forEach((list, point) => {
    const share = new Array(REGIONS.length).fill(0);
    for (const [weight, bone] of list) share[regionOf(names[bone])] += weight;
    region[point] = share.indexOf(Math.max(...share));
    const strongest = list.sort((a, b) => b[0] - a[0]).slice(0, 4);
    const total = strongest.reduce((sum, [weight]) => sum + weight, 0) || 1;
    strongest.forEach(([weight, bone], k) => { boneIndex[point * 4 + k] = bone; boneWeight[point * 4 + k] = Math.round((weight / total) * 255); });
  });
  return { bones, region, boneIndex, boneWeight };
}
