import { Triangle, Vector3 } from "three";
import type { ClothBinding, ClothPatch } from "@/types/cloth";

/** Bind a stitch to its nearest cage triangle, keeping thread attached during draping. */
export function nearestBinding(point: Vector3, points: Vector3[], patch: ClothPatch): ClothBinding {
  const triangle = new Triangle();
  const closest = new Vector3();
  const barycentric = new Vector3();
  let best = Infinity;
  let binding: ClothBinding = { ids: [], weights: [] };
  const at = (row: number, col: number) => patch.start + row * patch.columns + col % patch.columns;
  for (let row = 0; row < patch.rows; row++) {
    for (let col = 0; col < patch.columns; col++) {
      const a = at(row, col), b = at(row, col + 1), c = at(row + 1, col), d = at(row + 1, col + 1);
      for (const ids of [[a, b, c], [b, d, c]]) {
        triangle.set(points[ids[0]], points[ids[1]], points[ids[2]]);
        triangle.closestPointToPoint(point, closest);
        const distance = closest.distanceToSquared(point);
        if (distance >= best) continue;
        if (!triangle.getBarycoord(closest, barycentric)) continue;
        best = distance;
        binding = { ids, weights: barycentric.toArray() };
      }
    }
  }
  return binding;
}
