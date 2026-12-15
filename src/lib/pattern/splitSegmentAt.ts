import type { Point } from "@/types/pattern";

/** A cubic piece of curve, or a straight one (no handles). */
export type SegmentPart = { from: Point; to: Point; handles: [Point, Point] | null };

const lerp = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/**
 * A segment cut at parameters `ts` (sorted, each inside 0–1) into parts that trace exactly the same path: a curve split by de
 * Casteljau, so each part keeps the shape it had; a straight segment cut at those fractions of its length.
 */
export function splitSegmentAt(from: Point, to: Point, handles: [Point, Point] | null, ts: number[]): SegmentPart[] {
  const parts: SegmentPart[] = [];
  let rest: SegmentPart = { from, to, handles };
  let done = 0;
  for (const t of ts) {
    const local = (t - done) / (1 - done);
    if (!(local > 0 && local < 1)) continue;
    if (!rest.handles) {
      const at = lerp(rest.from, rest.to, local);
      parts.push({ from: rest.from, to: at, handles: null });
      rest = { from: at, to: rest.to, handles: null };
    } else {
      const [p0, [c1, c2], p3] = [rest.from, rest.handles, rest.to];
      const [a, b, c] = [lerp(p0, c1, local), lerp(c1, c2, local), lerp(c2, p3, local)];
      const [d, e] = [lerp(a, b, local), lerp(b, c, local)];
      const at = lerp(d, e, local);
      parts.push({ from: p0, to: at, handles: [a, d] });
      rest = { from: at, to: p3, handles: [e, c] };
    }
    done = t;
  }
  parts.push(rest);
  return parts;
}
