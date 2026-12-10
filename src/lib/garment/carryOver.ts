import type { MeshedPanel } from "@/types/drape";

/** Where each point of a finely cut piece lies on the same piece cut coarsely and draped: in the coarse triangle it falls in (or nearest), mixed from its corners. */
export function carryOver(
  fine: MeshedPanel,
  coarse: MeshedPanel,
  sources: Float64Array[],
  outputs: Float64Array[],
  first: number,
): void {
  const { points, triangles, particleOf } = coarse;
  fine.points.forEach(({ x, y }, local) => {
    let best = -Infinity, found = [0, 0, 0], shares = [1, 0, 0];
    for (let t = 0; t < triangles.length && best < -1e-9; t += 3) {
      const [a, b, c] = [points[triangles[t]], points[triangles[t + 1]], points[triangles[t + 2]]];
      const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      const v = ((x - a.x) * (c.y - a.y) - (y - a.y) * (c.x - a.x)) / area, w = ((b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x)) / area, u = 1 - v - w;
      if (Math.min(u, v, w) > best) { best = Math.min(u, v, w); found = [t, t + 1, t + 2]; shares = [u, v, w]; }
    }
    for (let channel = 0; channel < sources.length; channel++) {
      for (let axis = 0; axis < 3; axis++) {
        outputs[channel][(first + local) * 3 + axis] = found.reduce(
          (sum, corner, k) => sum + shares[k] * sources[channel][particleOf[triangles[corner]] * 3 + axis],
          0,
        );
      }
    }
  });
}
