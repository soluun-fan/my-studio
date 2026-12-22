import type { DrapedGarment } from "@/types/drape";
import type { SewPath } from "@/types/sewAlong";

/** A path's points where the garment ends up (xyz each), and how far along the path each lies (0 at its start, 1 at its end). */
export function sewPathPoints(garment: DrapedGarment, path: SewPath): { points: number[]; along: number[] } {
  const points = path.flatMap(([part, vertex]) => garment.parts[part].position.slice(vertex * 3, vertex * 3 + 3));
  const lengths = [0];
  for (let k = 1; k < path.length; k++) {
    const d = Math.hypot(points[k * 3] - points[k * 3 - 3], points[k * 3 + 1] - points[k * 3 - 2], points[k * 3 + 2] - points[k * 3 - 1]);
    lengths.push(lengths[k - 1] + d);
  }
  const total = lengths.at(-1) || 1;
  return { points, along: lengths.map((length) => length / total) };
}
