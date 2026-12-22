import type { CarriedCloth, LivePart } from "@/types/live";

/**
 * Each piece's pattern places as a share of the way across it (0 … 1) and the distance (m) from the end it hangs by: a wider piece keeps
 * its seams where they were, and a longer one goes on past the old hem instead of being squeezed into the old length (a sleeve 10 cm
 * longer buckled through itself 15 times). `fromLow`: the piece hangs by the end of its pattern with the lowest second coordinate.
 */
function places(uv: number[], count: number, fromLow: boolean): Float64Array {
  let [minU, minV, maxU, maxV] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let k = 0; k < count; k++) {
    [minU, maxU] = [Math.min(minU, uv[k * 2]), Math.max(maxU, uv[k * 2])];
    [minV, maxV] = [Math.min(minV, uv[k * 2 + 1]), Math.max(maxV, uv[k * 2 + 1])];
  }
  const out = new Float64Array(count * 2);
  for (let k = 0; k < count; k++) {
    out[k * 2] = (uv[k * 2] - minU) / (maxU - minU || 1);
    out[k * 2 + 1] = fromLow ? uv[k * 2 + 1] - minV : maxV - uv[k * 2 + 1];
  }
  return out;
}

/** Whether a hanging piece's points with the lower second pattern coordinate are the higher ones on the body: the end it hangs by. */
function hangsFromLow(uv: number[], count: number, first: number, positions: Float32Array): boolean {
  let [low, high, lowY, highY] = [Infinity, -Infinity, 0, 0];
  for (let k = 0; k < count; k++) {
    if (uv[k * 2 + 1] < low) [low, lowY] = [uv[k * 2 + 1], positions[(first + k) * 3 + 1]];
    if (uv[k * 2 + 1] > high) [high, highY] = [uv[k * 2 + 1], positions[(first + k) * 3 + 1]];
  }
  return lowY >= highY;
}

/**
 * Where an edited pattern's cloth starts: each point of a new piece is put where the same place of the old piece hangs (`places`), found in
 * the old piece's triangle round it, or carried on from the nearest one. The cloth then settles to its new size from there, the way a
 * pattern edit shows on the avatar at once instead of the garment being sewn again. Pieces taken off are simply left out. Null when a
 * piece is new: it hangs nowhere yet.
 */
export function carryCloth({ parts: old, positions }: CarriedCloth, parts: LivePart[], looseCount: number): Float64Array | null {
  const before = parts.map(({ key }) => old.find((was) => was.key === key));
  if (before.some((was) => !was)) return null;
  const loose = new Float64Array(looseCount * 3);
  parts.forEach((part, k) => {
    const was = before[k]!, fromLow = hangsFromLow(was.uv, was.count, was.first, positions);
    const from = places(was.uv, was.count, fromLow), to = places(part.uv, part.count, fromLow);
    for (let v = 0; v < part.count; v++) {
      const u = to[v * 2], w = to[v * 2 + 1];
      let best = [0, 0, 0], bestCorners = [0, 0, 0], worst = Infinity;
      for (let t = 0; t < was.index.length; t += 3) {
        const [a, b, c] = [was.index[t], was.index[t + 1], was.index[t + 2]];
        const ax = from[a * 2], ay = from[a * 2 + 1], bx = from[b * 2] - ax, by = from[b * 2 + 1] - ay, cx = from[c * 2] - ax, cy = from[c * 2 + 1] - ay;
        const area = bx * cy - by * cx;
        if (Math.abs(area) < 1e-12) continue;
        const l1 = ((u - ax) * cy - (w - ay) * cx) / area, l2 = (bx * (w - ay) - by * (u - ax)) / area, weights = [1 - l1 - l2, l1, l2];
        const outside = Math.max(0, ...weights.map((weight) => -weight));
        if (outside < worst) { worst = outside; best = weights; bestCorners = [a, b, c]; if (outside === 0) break; }
      }
      // Past the old piece the nearest triangle's surface is carried on.
      for (let axis = 0; axis < 3; axis++) {
        loose[(part.first + v) * 3 + axis] = bestCorners.reduce((sum, corner, j) => sum + positions[(was.first + corner) * 3 + axis] * best[j], 0);
      }
    }
  });
  return loose;
}
