/**
 * The share of `points` (particles of a belt) hidden under other cloth: from each, a level ray straight out from the belt's own middle; hidden when it
 * meets one of `triangles` on its way. Triangles wholly of `points` are the belt itself. A belt wholly under the garment crosses nothing, goes round the body
 * and sits level, so only looking at it from outside tells (owner, 2026-12-22: "maybe the belt is under the deel").
 */
export function coveredShare(p: Float64Array, points: Iterable<number>, triangles: ArrayLike<number>): number {
  const own = new Set(points);
  let cx = 0, cz = 0, hidden = 0;
  for (const v of own) { cx += p[v * 3] / own.size; cz += p[v * 3 + 2] / own.size; }
  for (const v of own) {
    const [x, y, z] = [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]], far = Math.hypot(x - cx, z - cz), dx = (x - cx) / far, dz = (z - cz) / far;
    for (let t = 0; t < triangles.length; t += 3) {
      const corners = [triangles[t], triangles[t + 1], triangles[t + 2]];
      if (corners.every((corner) => own.has(corner))) continue;
      // Where the triangle's edges cross this height, as distances along the ray and off it.
      const cut: [along: number, off: number][] = [];
      corners.forEach((from, k) => {
        const a = from * 3, b = corners[(k + 1) % 3] * 3, ya = p[a + 1] - y, yb = p[b + 1] - y;
        if (ya * yb >= 0) return;
        const s = ya / (ya - yb), qx = p[a] + (p[b] - p[a]) * s - x, qz = p[a + 2] + (p[b + 2] - p[a + 2]) * s - z;
        cut.push([qx * dx + qz * dz, qx * dz - qz * dx]);
      });
      if (cut.length < 2 || cut[0][1] * cut[1][1] > 0) continue;
      const [[alongA, offA], [alongB, offB]] = cut;
      if (alongA + ((alongB - alongA) * offA) / (offA - offB || 1) > 0.0005) { hidden++; break; }
    }
  }
  return hidden / own.size;
}
