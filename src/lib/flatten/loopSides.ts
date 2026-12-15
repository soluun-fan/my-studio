import type { CuttableMesh } from "./CuttableMesh";

const keyOf = (a: number, b: number) => (a < b ? `${a}:${b}` : `${b}:${a}`);

/**
 * The triangles on each side of a closed loop of mesh edges (`loop`, each point followed by the next, the last by the
 * first): `left` holds those whose own winding runs along the loop (seen from outside, the loop goes counter-clockwise
 * round them), `right` the others. Each side is filled from the loop over shared edges, never across the loop. Throws if
 * the loop does not cut the surface in two (the sides meet), or misses a mesh edge.
 */
export function loopSides(mesh: CuttableMesh, loop: number[]): { left: Set<number>; right: Set<number> } {
  const walls = new Set(loop.map((point, k) => keyOf(point, loop[(k + 1) % loop.length])));
  const left = new Set<number>(), right = new Set<number>();
  loop.forEach((a, k) => {
    const b = loop[(k + 1) % loop.length];
    const sharing = mesh.trianglesWithEdge(a, b);
    if (sharing.length === 0) throw new Error("The pen loop leaves the surface's edges.");
    for (const t of sharing) {
      const corners = mesh.corners(t);
      const forward = corners.some((p, j) => p === a && corners[(j + 1) % 3] === b);
      (forward ? left : right).add(t);
    }
  });
  const fill = (side: Set<number>, other: Set<number>) => {
    const queue = [...side];
    while (queue.length > 0) {
      const corners = mesh.corners(queue.pop()!);
      for (let j = 0; j < 3; j++) {
        const a = corners[j], b = corners[(j + 1) % 3];
        if (walls.has(keyOf(a, b))) continue;
        for (const next of mesh.trianglesWithEdge(a, b)) {
          if (side.has(next)) continue;
          if (other.has(next)) throw new Error("The pen loop does not close round a region.");
          side.add(next);
          queue.push(next);
        }
      }
    }
  };
  fill(left, right);
  fill(right, left);
  return { left, right };
}
