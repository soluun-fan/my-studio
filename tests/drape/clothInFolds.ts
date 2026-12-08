type Point = [number, number];

/** Length round the points' outer outline, as a tape measure drawn tight would read it. */
function tapeRound(points: Point[]): number {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Point[]) => {
    const kept: Point[] = [];
    for (const point of list) {
      while (kept.length > 1) {
        const [a, b] = kept.slice(-2);
        if ((b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]) > 0) break;
        kept.pop();
      }
      kept.push(point);
    }
    return kept.slice(0, -1);
  };
  const outline = [...half(sorted), ...half(sorted.reverse())];
  return outline.reduce((sum, point, i) => sum + Math.hypot(point[0] - outline[(i + 1) % outline.length][0], point[1] - outline[(i + 1) % outline.length][1]), 0);
}

/** How much longer (m) the cloth round the body is than a tape round its outside, at a share `up` of the way from hem to top: what lies in folds. */
export function clothInFolds({ positions: p, isBodice, grain: { triangles } }: { positions: Float64Array; isBodice: Uint8Array; grain: { triangles: Uint32Array } }, up: number): number {
  let low = Infinity, high = -Infinity;
  isBodice.forEach((isTrunk, v) => { if (isTrunk) { low = Math.min(low, p[v * 3 + 1]); high = Math.max(high, p[v * 3 + 1]); } });
  const y = low + (high - low) * up, points: Point[] = [];
  let length = 0;
  for (let t = 0; t < triangles.length; t += 3) {
    const corners = [triangles[t], triangles[t + 1], triangles[t + 2]];
    if (!corners.every((v) => isBodice[v])) continue;
    const cut = corners.flatMap((v, k): Point[] => {
      const a = v * 3, b = corners[(k + 1) % 3] * 3, above = p[a + 1] - y, next = p[b + 1] - y;
      if (above * next >= 0) return [];
      const share = above / (above - next);
      return [[p[a] + (p[b] - p[a]) * share, p[a + 2] + (p[b + 2] - p[a + 2]) * share]];
    });
    if (cut.length !== 2) continue;
    length += Math.hypot(cut[0][0] - cut[1][0], cut[0][1] - cut[1][1]);
    points.push(...cut);
  }
  return length - tapeRound(points);
}
