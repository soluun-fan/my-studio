import type { BodyModel } from "@/types/body";
import { smoothSurface } from "./smoothSurface";

/** The model's own control for the points of the chest: the skin it moves most is where they are. */
const TIP_TARGET = "breast/breast-point-incr";
/** Round each one (m) the skin is evened out, and how often. */
const REACH = 0.055;
const PASSES = 40;

/** Rounds off the points of the chest, as a mannequin's are. */
export function softenChest(model: BodyModel, positions: Float64Array): void {
  const target = model.targets.get(TIP_TARGET);
  if (!target) return;
  const tips = [1, -1].map((side) => {
    let tip = 0, most = 0;
    target.indices.forEach((v, k) => {
      const moved = Math.hypot(target.deltas[k * 3], target.deltas[k * 3 + 1], target.deltas[k * 3 + 2]);
      if (positions[v * 3] * side > 0 && moved > most) { most = moved; tip = v; }
    });
    return Array.from(positions.subarray(tip * 3, tip * 3 + 3));
  });
  const amount = Float32Array.from({ length: model.bodyVertexCount }, (_, v) => {
    const away = Math.min(...tips.map(([x, y, z]) => Math.hypot(positions[v * 3] - x, positions[v * 3 + 1] - y, positions[v * 3 + 2] - z)));
    return Math.max(0, 1 - away / REACH);
  });
  smoothSurface(positions, model.triangles, amount, PASSES, 0);
}
