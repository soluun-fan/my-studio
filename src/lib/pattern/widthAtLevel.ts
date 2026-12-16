import type { Point } from "@/types/pattern";

/**
 * How wide (cm) a closed polygon is at height `y`: from its leftmost to its rightmost crossing of that level, 0 where it does not
 * reach. For a piece's seam polygon at its hip notch this is the hip measured on the pattern.
 */
export function widthAtLevel(points: Point[], y: number): number {
  const crossings = points.flatMap((from, i) => {
    const to = points[(i + 1) % points.length];
    if ((from.y - y) * (to.y - y) > 0 || from.y === to.y) return [];
    return [from.x + ((y - from.y) / (to.y - from.y)) * (to.x - from.x)];
  });
  return crossings.length < 2 ? 0 : Math.max(...crossings) - Math.min(...crossings);
}
