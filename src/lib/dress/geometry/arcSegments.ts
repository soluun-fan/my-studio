import type { OutlineSegment, Point } from "@/types/pattern";

/** Largest arc span one cubic approximates (error < 0.003 % of the radius at 45°). */
const MAX_SPAN = Math.PI / 4;

/**
 * Circular arc as cubic Béziers, from angle a0 to a1 (radians, screen coordinates: 0 = +x, π/2 = +y).
 * The arc starts at center + radius·(cos a0, sin a0); that start point is not included.
 */
export function arcSegments(center: Point, radius: number, a0: number, a1: number): OutlineSegment[] {
  const count = Math.max(1, Math.ceil(Math.abs(a1 - a0) / MAX_SPAN));
  const span = (a1 - a0) / count;
  const handle = (4 / 3) * Math.tan(span / 4) * radius;
  const at = (angle: number) => ({ x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) });

  return Array.from({ length: count }, (_, i) => {
    const start = a0 + span * i;
    const end = start + span;
    const p0 = at(start);
    const p3 = at(end);
    return {
      kind: "cubic" as const,
      c1: { x: p0.x - handle * Math.sin(start), y: p0.y + handle * Math.cos(start) },
      c2: { x: p3.x + handle * Math.sin(end), y: p3.y - handle * Math.cos(end) },
      to: p3,
    };
  });
}
