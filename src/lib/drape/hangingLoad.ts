import type { DrapeMesh } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";

const GRAVITY = 9.81;
/** Height (m) of the slices the garment is weighed in. */
const SLICE = 0.02;

/**
 * The pull (N per metre of width) in a garment's cloth at each height: the weight of everything below it, carried by the width of
 * the body of the garment there. A narrow yoke carries the whole garment and is pulled several times harder than the cloth at the waist.
 */
export function hangingLoad({ positions, triangles, corners, layers, isBodice }: DrapeMesh, { gsm }: FabricPreset): (height: number) => number {
  let bottom = Infinity, top = -Infinity;
  for (let i = 1; i < positions.length; i += 3) { bottom = Math.min(bottom, positions[i]); top = Math.max(top, positions[i]); }
  const slices = Math.max(1, Math.ceil((top - bottom) / SLICE));
  const sliceOf = (height: number) => Math.min(slices - 1, Math.max(0, Math.floor((height - bottom) / SLICE)));
  const weight = new Float64Array(slices), carrying = new Float64Array(slices);
  const hasTrunk = isBodice.includes(1);
  for (let t = 0; t < triangles.length / 3; t++) {
    const points = [0, 1, 2].map((k) => triangles[t * 3 + k]);
    const [ax, ay, bx, by, cx, cy] = corners.subarray(t * 6, t * 6 + 6);
    const area = Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
    const slice = sliceOf(points.reduce((sum, v) => sum + positions[v * 3 + 1], 0) / 3);
    weight[slice] += (area * (gsm / 1000) * GRAVITY * points.reduce((sum, v) => sum + layers[v], 0)) / 3;
    if (!hasTrunk || points.every((v) => isBodice[v])) carrying[slice] += area;
  }
  const load = new Float64Array(slices);
  let below = 0;
  for (let s = 0; s < slices; s++) {
    below += weight[s];
    load[s] = (below * SLICE) / Math.max(carrying[s], SLICE * SLICE);
  }
  return (height) => load[sliceOf(height)];
}
