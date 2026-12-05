import type { MeshedPanel } from "@/types/drape";

/**
 * The piece's hem as a function of x (flat pattern metres): the lowest outline edge over x (the largest pattern y,
 * which runs downward). It follows a curved hem, such as the front's bust room, as well as a straight one, so hem
 * stitching and the turned-up hem plies sit the same distance up from the edge all the way across.
 */
export function hemEdgeY(panel: MeshedPanel): (x: number) => number {
  const uses = new Map<string, number>();
  const { triangles, points } = panel;
  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k], b = triangles[t + ((k + 1) % 3)];
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      uses.set(key, (uses.get(key) ?? 0) + 1);
    }
  }
  // Outline edges belong to one triangle only.
  const outline = [...uses].filter(([, count]) => count === 1).map(([key]) => key.split(",").map(Number));
  const lowest = Math.max(...points.map((point) => point.y));
  return (x: number) => {
    let y = -Infinity;
    for (const [a, b] of outline) {
      const p = points[a], q = points[b];
      if ((p.x - x) * (q.x - x) > 0 || p.x === q.x) continue;
      y = Math.max(y, p.y + ((x - p.x) * (q.y - p.y)) / (q.x - p.x));
    }
    return Number.isFinite(y) ? y : lowest;
  };
}
