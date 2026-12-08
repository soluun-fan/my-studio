import { sampleLevel } from "@/lib/dress/geometry/sampleLevel";
import type { Dart } from "@/types/dress";
import type { EdgeKind, PatternSegment } from "@/types/dressPattern";
import { trueDartLegs } from "./trueDartLegs";

export type WaistDart = { id: Dart["id"]; x: number; width: number; length: number };

const STEPS_PER_SPAN = 6;

/**
 * A waist seam y = level(x) from x0 to x1 (x0 < x1) with darts cut into it. Each dart is centred on its x,
 * `width` wide at the waist and `length` long; legs are trued equal (D-15). Returns the segments after the
 * start point (x0) up to and including x1, and the trued darts.
 */
export function waistWithDarts(
  level: (x: number) => number,
  x0: number,
  x1: number,
  waistDarts: WaistDart[],
  edgeId: string,
  edge: EdgeKind = "seam",
): { segments: PatternSegment[]; darts: Dart[] } {
  const segments: PatternSegment[] = [];
  const darts: Dart[] = [];
  let cursor = x0;
  const lineTo = (x: number, y: number, kind: EdgeKind, id?: string) =>
    segments.push({ kind: "line", to: { x, y }, edge: kind, edgeId: id });

  for (const waistDart of [...waistDarts].sort((a, b) => a.x - b.x)) {
    const leftX = waistDart.x - waistDart.width / 2;
    const rightX = waistDart.x + waistDart.width / 2;
    const apex = { x: waistDart.x, y: level(waistDart.x) + waistDart.length };
    const dart = trueDartLegs(waistDart.id, apex, { x: leftX, y: level(leftX) }, { x: rightX, y: level(rightX) });
    darts.push(dart);
    for (const point of sampleLevel(level, cursor, leftX, STEPS_PER_SPAN).slice(1, -1)) {
      lineTo(point.x, point.y, edge, edgeId);
    }
    lineTo(dart.legA.x, dart.legA.y, edge, edgeId);
    lineTo(apex.x, apex.y, "dart");
    lineTo(dart.legB.x, dart.legB.y, "dart");
    cursor = rightX;
  }
  for (const point of sampleLevel(level, cursor, x1, STEPS_PER_SPAN).slice(1)) lineTo(point.x, point.y, edge, edgeId);

  return { segments, darts };
}
