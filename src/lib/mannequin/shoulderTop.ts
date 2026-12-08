import type { BodyModel } from "@/types/body";

/** The highest point of the body's shoulder (neck and head left out) at `across` metres to the left of its centre. */
export function shoulderTop(model: BodyModel, positions: Float64Array, across: number): { y: number; z: number } {
  const head = model.regions.indexOf("head");
  const { triangles, region } = model;
  const top = { y: -Infinity, z: 0 };
  for (let t = 0; t < triangles.length; t++) {
    const a = triangles[t], b = triangles[t % 3 === 2 ? t - 2 : t + 1];
    if (region[a] === head || region[b] === head) continue;
    const xa = positions[a * 3] - across, xb = positions[b * 3] - across;
    if (xa < 0 === xb < 0) continue;
    const s = xa / (xa - xb);
    const y = positions[a * 3 + 1] + (positions[b * 3 + 1] - positions[a * 3 + 1]) * s;
    if (y > top.y) { top.y = y; top.z = positions[a * 3 + 2] + (positions[b * 3 + 2] - positions[a * 3 + 2]) * s; }
  }
  return top;
}
