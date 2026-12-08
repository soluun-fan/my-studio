/** Where the edges of the given triangles cross the horizontal plane at height y, as a flat list of (x, z) points. */
export function planeCrossings(positions: Float64Array, triangles: ArrayLike<number>, y: number): number[] {
  const points: number[] = [];
  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k] * 3, b = triangles[t + ((k + 1) % 3)] * 3;
      const ya = positions[a + 1] - y, yb = positions[b + 1] - y;
      if (ya < 0 === yb < 0) continue;
      const s = ya / (ya - yb);
      points.push(positions[a] + (positions[b] - positions[a]) * s, positions[a + 2] + (positions[b + 2] - positions[a + 2]) * s);
    }
  }
  return points;
}
