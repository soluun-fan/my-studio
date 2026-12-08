import type { DrapeMesh } from "@/types/drape";

type Side = { opposite: number; fromLow: number; fromHigh: number };

/** Where a triangle's far corner lies off the shared edge: along it from its lower-numbered end, and out from it. */
const unfold = ({ fromLow, fromHigh }: Side, length: number) => {
  const along = (fromLow ** 2 - fromHigh ** 2 + length ** 2) / (2 * length);
  return { along, out: Math.sqrt(Math.max(0, fromLow ** 2 - along ** 2)) };
};

/**
 * Straight ways across two neighbouring triangles laid flat, from corner to opposite corner: [from, to, across the grain, along the
 * grain] (m). Paths along triangle edges alone zigzag and come out up to 15% longer than the cloth; with these they are within a few percent.
 */
export function flatShortcuts({ triangles, corners }: Pick<DrapeMesh, "triangles" | "corners">): [number, number, number, number][] {
  const shortcuts: [number, number, number, number][] = [];
  const sides = new Map<string, Side>();
  for (let t = 0; t < triangles.length / 3; t++) {
    const to = (i: number, j: number) => [corners[t * 6 + j * 2] - corners[t * 6 + i * 2], corners[t * 6 + j * 2 + 1] - corners[t * 6 + i * 2 + 1]];
    for (let k = 0; k < 3; k++) {
      const a = triangles[t * 3 + k], b = triangles[t * 3 + ((k + 1) % 3)], far = (k + 2) % 3;
      const [low, high] = a < b ? [k, (k + 1) % 3] : [(k + 1) % 3, k];
      const [ex, ey] = to(low, high), [fx, fy] = to(low, far), length = Math.hypot(ex, ey);
      const side = { opposite: triangles[t * 3 + far], fromLow: Math.hypot(fx, fy), fromHigh: Math.hypot(...to(high, far)) };
      const key = `${Math.min(a, b)},${Math.max(a, b)}`, other = sides.get(key);
      if (!other) { sides.set(key, side); continue; }
      if (other.opposite === side.opposite || length < 1e-9) continue;
      const here = unfold(side, length), there = unfold(other, length), across = here.out + there.out;
      if (across < 1e-9) continue;
      // Only where the straight way stays on the cloth: it must pass between the shared edge's ends.
      const passes = here.along + ((there.along - here.along) * here.out) / across;
      if (passes < 0 || passes > length) continue;
      // In this triangle's own grain: the shared edge's way (u), and the way out of it towards the other triangle (n).
      const ux = ex / length, uy = ey / length, turn = ex * fy - ey * fx > 0 ? 1 : -1;
      const along = there.along - here.along, nx = uy * turn, ny = -ux * turn;
      shortcuts.push([side.opposite, other.opposite, along * ux + across * nx, along * uy + across * ny]);
    }
  }
  return shortcuts;
}
