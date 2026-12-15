import type { FlatPatch, FlattenOptions, SurfacePatch } from "@/types/flatten";
import { arapFlatten } from "./arapFlatten";
import { lscmFlatten } from "./lscmFlatten";

/**
 * Unrolls a piece of surface flat with the least distortion (plan B14): a conformal map (LSCM) to start, then as-rigid-as-possible
 * rounds (ARAP) to keep lengths, then the ease: the flat piece scaled by 1 + ease (−0.1 cuts a stretch fit 10 % smaller). The
 * flat piece keeps the surface's side up: a patch seen from outside stays counter-clockwise.
 */
export function flattenPatch(patch: SurfacePatch, { ease = 0, rounds = 40 }: FlattenOptions = {}): FlatPatch {
  const layout = arapFlatten(patch, lscmFlatten(patch), rounds);
  const { triangles } = patch;
  let signed = 0;
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [triangles[t * 3] * 2, triangles[t * 3 + 1] * 2, triangles[t * 3 + 2] * 2];
    signed += (layout[b] - layout[a]) * (layout[c + 1] - layout[a + 1]) - (layout[c] - layout[a]) * (layout[b + 1] - layout[a + 1]);
  }
  const flip = signed < 0 ? -1 : 1;
  const points = layout.map((value, k) => value * (1 + ease) * (k % 2 === 0 ? flip : 1));
  return { points, triangles };
}
