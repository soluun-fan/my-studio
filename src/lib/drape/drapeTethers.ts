import type { DrapeMesh, DrapeTethers } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import { flatShortcuts } from "./flatShortcuts";
import { hangingLength } from "./hangingLength";
import { hangingLoad } from "./hangingLoad";

/** Particles this close (m) below the top of the arranged garment hang it: the shoulders, the neckline and the band. */
const ANCHOR_BAND = 0.05;

/**
 * Long range attachments (Kim, Chentanez & Müller 2012): each particle is tied to its nearest anchor near the top of
 * the garment by its distance through the flat cloth (shortest path over the pattern's triangles, across welded
 * seams). The tie only acts when taut, so weight below can never pull the cloth longer than the pattern allows, however
 * slowly the solver's constraints carry the load from the shoulders down.
 *
 * Its length includes what the fabric really stretches under the garment's own weight (`hangingLoad`, `hangingLength`: well
 * under 1% down a jersey tee below its yoke). The solver's single pass adds about L·g·dt²/h² to that, 3% in any fabric. With the lock-up stretch allowed instead (8% for
 * jersey) that false length stayed: hems hung low, and cloth stretched plumb stood off the body like a hoop instead of folding.
 *
 * While the garment is sewn, the reach eases from `start`, the length of that same path in the arranged garment (not
 * the straight line to the anchor, which cuts through the chest). A straight-line start was shorter than the cloth
 * around the bust could reach: the ties jerked the falling front up, the squeezed front bowed out, and friction and
 * bending kept it bowed forward of the chest.
 */
export function drapeTethers(mesh: DrapeMesh, fabric: FabricPreset): DrapeTethers {
  const { triangles, corners, positions, isBodice } = mesh;
  const count = positions.length / 3;
  let top = -Infinity;
  for (let v = 0; v < count; v++) top = Math.max(top, positions[v * 3 + 1]);
  const loadAt = hangingLoad(mesh, fabric);
  const neighbours: [number, number][][] = Array.from({ length: count }, () => []);
  const join = (a: number, b: number, x: number, y: number) => {
    const length = hangingLength(x, y, loadAt((positions[a * 3 + 1] + positions[b * 3 + 1]) / 2), fabric);
    neighbours[a].push([b, length]);
    neighbours[b].push([a, length]);
  };
  for (let t = 0; t < triangles.length / 3; t++) {
    for (let k = 0; k < 3; k++) {
      const i = t * 6 + k * 2, j = t * 6 + ((k + 1) % 3) * 2;
      join(triangles[t * 3 + k], triangles[t * 3 + ((k + 1) % 3)], corners[j] - corners[i], corners[j + 1] - corners[i + 1]);
    }
  }
  for (const shortcut of flatShortcuts(mesh)) join(...shortcut);
  const anchor = new Uint32Array(count).map((_, v) => v);
  const via = new Int32Array(count).fill(-1);
  const rest = new Float64Array(count).fill(Infinity);
  const queue: number[] = [];
  for (let v = 0; v < count; v++) {
    if (positions[v * 3 + 1] < top - ANCHOR_BAND) continue;
    rest[v] = 0;
    queue.push(v);
  }
  // Shortest paths from all anchors at once (label-correcting; steps are all one or two particle distances long).
  const isQueued = new Uint8Array(count);
  queue.forEach((v) => { isQueued[v] = 1; });
  for (let head = 0; head < queue.length; head++) {
    const v = queue[head];
    isQueued[v] = 0;
    for (const [next, length] of neighbours[v]) {
      if (rest[v] + length >= rest[next] - 1e-12) continue;
      rest[next] = rest[v] + length;
      anchor[next] = anchor[v];
      via[next] = v;
      if (!isQueued[next]) { isQueued[next] = 1; queue.push(next); }
    }
  }
  // Each path's arranged length, following it back to its anchor (memoised; paths are a few dozen edges).
  const start = new Float64Array(count).fill(-1);
  const arranged = (v: number): number => {
    if (start[v] >= 0) return start[v];
    const from = via[v];
    const step = from < 0 ? 0 : Math.hypot(positions[v * 3] - positions[from * 3], positions[v * 3 + 1] - positions[from * 3 + 1],
      positions[v * 3 + 2] - positions[from * 3 + 2]);
    start[v] = from < 0 ? 0 : arranged(from) + step;
    return start[v];
  };
  for (let v = 0; v < count; v++) arranged(v);
  // A sleeve rests on the arm all along it: tied to the neckline it was drawn up and pinched into a pleat.
  if (isBodice.includes(1)) isBodice.forEach((isTrunk, v) => { if (!isTrunk) anchor[v] = v; });
  return { anchor, rest: rest.map((value) => (Number.isFinite(value) ? value : 0)), start };
}
