const CELL = 0.03;

/** Mesh edges that pass through a triangle they don't touch (cloth through cloth), over the whole garment. */
export function garmentCrossings(p: Float64Array, triangles: ArrayLike<number>, found?: (edge: [number, number], triangle: number) => void): number {
  const neighbours = new Map<number, Set<number>>();
  const edges: [number, number][] = [];
  const seen = new Set<number>();
  for (let t = 0; t < triangles.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = triangles[t + k], b = triangles[t + ((k + 1) % 3)], id = Math.min(a, b) * 1e6 + Math.max(a, b);
    if (!seen.has(id)) { seen.add(id); edges.push([a, b]); }
    for (const [x, y] of [[a, b], [b, a]]) { if (!neighbours.has(x)) neighbours.set(x, new Set([x])); neighbours.get(x)!.add(y); }
  }
  const cellsOf = (points: number[], visit: (cell: string) => void) => {
    const range = [0, 1, 2].map((axis) => { const values = points.map((v) => Math.floor(p[v * 3 + axis] / CELL)); return [Math.min(...values), Math.max(...values)]; });
    for (let x = range[0][0]; x <= range[0][1]; x++) for (let y = range[1][0]; y <= range[1][1]; y++) for (let z = range[2][0]; z <= range[2][1]; z++) visit(`${x},${y},${z}`);
  };
  const cells = new Map<string, number[]>();
  for (let t = 0; t < triangles.length; t += 3) cellsOf([triangles[t], triangles[t + 1], triangles[t + 2]], (cell) => { const held = cells.get(cell); if (held) held.push(t); else cells.set(cell, [t]); });
  let count = 0;
  for (const [a, b] of edges) {
    const tested = new Set<number>();
    const dx = p[b * 3] - p[a * 3], dy = p[b * 3 + 1] - p[a * 3 + 1], dz = p[b * 3 + 2] - p[a * 3 + 2];
    cellsOf([a, b], (cell) => {
      for (const t of cells.get(cell) ?? []) {
        if (tested.has(t)) continue;
        tested.add(t);
        const [i, j, k] = [triangles[t], triangles[t + 1], triangles[t + 2]];
        if ([i, j, k].some((v) => neighbours.get(a)!.has(v) || neighbours.get(b)!.has(v))) continue;
        const e1 = [0, 1, 2].map((axis) => p[j * 3 + axis] - p[i * 3 + axis]), e2 = [0, 1, 2].map((axis) => p[k * 3 + axis] - p[i * 3 + axis]);
        const h = [dy * e2[2] - dz * e2[1], dz * e2[0] - dx * e2[2], dx * e2[1] - dy * e2[0]];
        const det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
        if (Math.abs(det) < 1e-14) continue;
        const s = [0, 1, 2].map((axis) => p[a * 3 + axis] - p[i * 3 + axis]);
        const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det;
        const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
        const v = (dx * q[0] + dy * q[1] + dz * q[2]) / det, along = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det;
        if (u >= 0 && v >= 0 && u + v <= 1 && along >= 0 && along <= 1) { count++; found?.([a, b], t); }
      }
    });
  }
  return count;
}
