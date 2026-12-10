import { pointsToPath } from "@/lib/pattern/pointsToPath";
import type { Point } from "@/types/pattern";

export function adultDeelPiecePath(points: Point[], x = 0, y = 0): string {
  return pointsToPath(points.map((point) => ({ x: point.x + x, y: point.y + y })));
}
