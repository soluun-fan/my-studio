import type { Point } from "@/types/pattern";

/** The middle of the triangle whose corners start at `first` in `triangles`. */
export function middleOf(points: readonly Point[], triangles: Uint32Array, first: number): Point {
  const [a, b, c] = [0, 1, 2].map((corner) => points[triangles[first + corner]]);
  return { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 };
}
