type Shape = { position: ArrayLike<number>; index: ArrayLike<number> };

/** Points closer together than this (m) are one point of the sewn garment. */
const SAME = 2e-5;

/** The way each point of each piece faces (x, y, z, unit length). Pieces sewn together share it along their seam, so cloth goes on smoothly from one to the next. */
export function surfaceNormals(shapes: Shape[]): Float32Array[] {
  const shared = new Map<string, number>();
  const sums: number[] = [];
  const spots = shapes.map(({ position }) => Array.from({ length: position.length / 3 }, (_, v) => {
    const key = [0, 1, 2].map((axis) => Math.round(position[v * 3 + axis] / SAME)).join();
    const known = shared.get(key) ?? sums.push(0, 0, 0) / 3 - 1;
    shared.set(key, known);
    return known * 3;
  }));
  shapes.forEach(({ position, index }, k) => {
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
      const ux = position[b] - position[a], uy = position[b + 1] - position[a + 1], uz = position[b + 2] - position[a + 2];
      const vx = position[c] - position[a], vy = position[c + 1] - position[a + 1], vz = position[c + 2] - position[a + 2];
      for (const corner of [index[t], index[t + 1], index[t + 2]]) {
        const spot = spots[k][corner];
        sums[spot] += uy * vz - uz * vy;
        sums[spot + 1] += uz * vx - ux * vz;
        sums[spot + 2] += ux * vy - uy * vx;
      }
    }
  });
  return spots.map((places) => {
    const normals = new Float32Array(places.length * 3);
    places.forEach((spot, v) => {
      const length = Math.hypot(sums[spot], sums[spot + 1], sums[spot + 2]) || 1;
      for (let axis = 0; axis < 3; axis++) normals[v * 3 + axis] = sums[spot + axis] / length;
    });
    return normals;
  });
}
