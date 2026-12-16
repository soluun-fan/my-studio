import type { CornerStyle } from "@/types/allowance";
import type { Point } from "@/types/pattern";
import { offsetPolygon } from "./offsetPolygon";

type Line = { at: Point; dir: Point };

const add = (a: Point, b: Point, k = 1): Point => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const meet = (a: Line, b: Line): Point | null => {
  const cross = a.dir.x * b.dir.y - a.dir.y * b.dir.x;
  if (Math.abs(cross) < 1e-9) return null;
  const t = ((b.at.x - a.at.x) * b.dir.y - (b.at.y - a.at.y) * b.dir.x) / cross;
  return add(a.at, a.dir, t);
};
/** `dir` mirrored across a line running along `axis` (a unit vector). */
const mirrored = (dir: Point, axis: Point): Point => {
  const along = dir.x * axis.x + dir.y * axis.y;
  return { x: 2 * along * axis.x - dir.x, y: 2 * along * axis.y - dir.y };
};

/**
 * The cut line round a clockwise (screen) seam polygon (plan B6): `widths[i]` is the allowance (cm) of the edge points[i] →
 * points[i+1], `corners[i]` the style at points[i], between the edge before it and the edge after it, and `foldsBack[i]` says the
 * edge from points[i] is turned up (a hem). Mitred corners are `offsetPolygon`'s, unchanged. Squared: the incoming allowance runs
 * on to the line square to the outgoing seam through the corner, then along it. Turned back: the allowance of the seam meeting
 * the hem continues, past the hem's seam line, as its mirror across that line, so the folded-up hem allowance lies on it.
 * A corner whose construction runs away (near-parallel edges) keeps its mitre.
 */
export function allowanceCutLine(points: Point[], widths: number[], corners: CornerStyle[], foldsBack: boolean[]): Point[] {
  const mitres = offsetPolygon(points, widths);
  const count = points.length;
  const reach = 4 * Math.max(...widths, 0.1);
  const edge = (i: number) => {
    const from = points[(i + count) % count], to = points[(i + 1 + count) % count];
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const dir = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
    return { from, dir, normal: { x: dir.y, y: -dir.x }, width: widths[(i + count) % count] };
  };
  const near = (corner: Point, candidates: (Point | null)[]) =>
    candidates.every((p) => p && Math.hypot(p.x - corner.x, p.y - corner.y) <= reach) ? (candidates as Point[]) : null;

  return points.flatMap((corner, i) => {
    const style = corners[i] ?? "mitred";
    if (style === "mitred") return [mitres[i]];
    const before = edge(i - 1), after = edge(i);
    const beforeCut: Line = { at: add(corner, before.normal, before.width), dir: before.dir };
    const afterCut: Line = { at: add(corner, after.normal, after.width), dir: after.dir };
    if (style === "squared") {
      const square = meet(beforeCut, { at: corner, dir: after.normal });
      return near(corner, [square, afterCut.at]) ?? [mitres[i]];
    }
    const isAfterTurned = foldsBack[i] || (!foldsBack[(i - 1 + count) % count] && after.width >= before.width);
    if (isAfterTurned) {
      // The seam before the corner meets the hem after it: its allowance crosses the hem's seam line, then mirrors.
      const crossing = meet(beforeCut, { at: corner, dir: after.dir });
      const turned = crossing && meet({ at: crossing, dir: mirrored(before.dir, after.dir) }, afterCut);
      return near(corner, [crossing, turned]) ?? [mitres[i]];
    }
    // The hem comes before the corner, the seam after it: the same, mirrored in walking order.
    const crossing = meet(afterCut, { at: corner, dir: before.dir });
    const turned = crossing && meet({ at: crossing, dir: mirrored(after.dir, before.dir) }, beforeCut);
    return near(corner, [turned, crossing]) ?? [mitres[i]];
  });
}
