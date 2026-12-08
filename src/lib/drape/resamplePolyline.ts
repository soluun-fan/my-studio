import { pointAtLength } from "@/lib/pattern/pointAtLength";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { Point } from "@/types/pattern";

/** `segments + 1` points evenly spaced along a polyline, both ends kept. */
export function resamplePolyline(points: Point[], segments: number): Point[] {
  const total = polylineLength(points);
  return Array.from({ length: segments + 1 }, (_, i) =>
    i === 0 ? points[0] : i === segments ? points[points.length - 1] : pointAtLength(points, (total * i) / segments).point);
}
