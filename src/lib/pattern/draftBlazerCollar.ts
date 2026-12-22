import type { BlazerFront } from "@/types/blazer";
import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { BLAZER_ALLOWANCE } from "./blazerAllowance";

const shoelace = (points: Point[]) => points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0);
const unit = (from: Point, to: Point): Point => { const size = Math.hypot(to.x - from.x, to.y - from.y); return { x: (to.x - from.x) / size, y: (to.y - from.y) / size }; };
/** Each corner of a clockwise polygon moved out so the edge leaving point k runs `out[k]` further out, parallel. */
const grown = (points: Point[], out: number[]): Point[] =>
  points.map((point, k) => {
    const before = points[(k - 1 + points.length) % points.length], after = points[(k + 1) % points.length];
    const [d1, d2] = [unit(before, point), unit(point, after)], [n1, n2] = [{ x: d1.y, y: -d1.x }, { x: d2.y, y: -d2.x }];
    const [a, b] = [{ x: point.x + n1.x * out[(k - 1 + points.length) % points.length], y: point.y + n1.y * out[(k - 1 + points.length) % points.length] }, { x: point.x + n2.x * out[k], y: point.y + n2.y * out[k] }];
    const cross = d1.x * d2.y - d1.y * d2.x;
    if (Math.abs(cross) < 1e-6) return b;
    const t = ((b.x - a.x) * d2.y - (b.y - a.y) * d2.x) / cross;
    return { x: a.x + d1.x * t, y: a.y + d1.y * t };
  });

/**
 * The blazer's under collar and top collar (ALDM ch.7 ref. 8, `calcBlazerFront`), turned so centre back stands upright at x = 0.
 * Under collar: centre back 10–11 (through 9), the neck edge from 10 along the roll line to 12 and on along the gorge to the collar
 * point 13, the collar's end 13–14, the outer edge 14–11 slightly curved; cut as a pair with a seam at centre back (ALDM "under collar
 * at CB"). Top collar: the same with about 0.5 more on the style line and neck edge (ALD p.129), cut on the fold at centre back.
 */
export function draftBlazerCollar(front: BlazerFront): PieceDraft[] {
  const { p7, p9, p10, p11, p12, collarPoint: p13, p14 } = front;
  // Turn the roll line 7–9 to run level, centre back on the left.
  const roll = unit(p7, p9), turn = Math.atan2(-roll.y, -roll.x), [cos, sin] = [Math.cos(-turn), Math.sin(-turn)];
  const place = ({ x, y }: Point): Point => ({ x: (x - p9.x) * cos - (y - p9.y) * sin, y: (x - p9.x) * sin + (y - p9.y) * cos });
  let corners = [p10, p12, p13, p14, p11].map(place);
  const isClockwise = shoelace(corners) > 0;
  if (!isClockwise) corners = [corners[0], corners[4], corners[3], corners[2], corners[1]];
  const names = isClockwise ? ["neck", "neck", "collarEnd", "outer", "centreBack"] : ["centreBack", "outer", "collarEnd", "neck", "neck"];
  const piece = (points: Point[], isTop: boolean): PieceDraft => {
    const outline = points.map((_, k): OutlineSegment => {
      const to = points[(k + 1) % points.length], from = points[k], edge = names[k];
      if (edge !== "outer") return { kind: "line", to, edge, ...(edge === "neck" && names[k + 1] === "neck" && { continues: true }), ...(isTop && edge === "centreBack" && { onFold: true }) };
      // The outer edge leaves the end square to centre back's line and meets centre back square to it.
      const span = Math.hypot(to.x - from.x, to.y - from.y) / 3, level = from.x < to.x ? 1 : -1;
      return { kind: "cubic", c1: { x: from.x + level * span, y: from.y }, c2: { x: to.x - level * span, y: to.y }, to, edge };
    });
    const xs = points.map(({ x }) => x), [low, high] = [Math.min(...points.map(({ y }) => y)), Math.max(...points.map(({ y }) => y))];
    return {
      id: isTop ? "topCollar" : "underCollar", cut: isTop ? "fold" : "pair", start: points[0], outline, notches: [],
      grainline: { from: { x: 1.5, y: low + 1 }, to: { x: 1.5, y: high - 1 } },
      labelAt: { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (low + high) / 2 }, dimensions: [],
    };
  };
  const extra = BLAZER_ALLOWANCE.topCollarExtra, out = names.map((name) => (name === "centreBack" ? 0 : extra));
  return [piece(corners, false), piece(grown(corners, out), true)];
}
