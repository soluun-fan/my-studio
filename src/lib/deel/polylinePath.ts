import type { Point } from "@/types/pattern";

/** SVG path data through the points, closed with Z when `closed`. Rounded to 0.1 mm. */
export function polylinePath(points: Point[], closed = false): string {
  const round = (value: number) => Math.round(value * 10) / 10;
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${round(p.x)} ${round(p.y)}`).join(" ");
  return closed ? `${path} Z` : path;
}
