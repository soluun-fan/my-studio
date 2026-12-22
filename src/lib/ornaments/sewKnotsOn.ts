import type { AddedPartId, KnotCut } from "@/types/addedPart";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Point } from "@/types/pattern";
import { DEEL_TRIM_EDGES } from "./deelTrimEdges";
import { patchOnMark } from "./patchOnMark";
import { trimRun } from "./trimRun";

/** How far in from the opening (m) a knot sits, and half its size on the 3D garment (the knot with its loop over it). */
const INSET = 0.022, HALF = 0.012;

/** The point and the way along a line at a share of its length. */
function along(points: readonly Point[], share: number): { at: Point; way: Point } {
  const steps = points.slice(1).map((point, k) => Math.hypot(point.x - points[k].x, point.y - points[k].y)), total = steps.reduce((a, b) => a + b, 0);
  let left = share * total, k = 0;
  while (k < steps.length - 1 && left > steps[k]) left -= steps[k++];
  const [a, b] = [points[k], points[k + 1]], t = steps[k] ? left / steps[k] : 0;
  return { at: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, way: { x: (b.x - a.x) / (steps[k] || 1), y: (b.y - a.y) / (steps[k] || 1) } };
}

/**
 * Knot buttons with their loops (D-71) on the 3D deel: one small diamond for each, just inside the outer front's opening at its place,
 * held at its mark like a patch (`patchOnMark`), its points along and across the opening. The outline walks the opening up from C2 to the
 * neck; the places are counted down from the neck.
 */
export function sewKnotsOn({ pieces, seams }: { pieces: GarmentPiece[]; seams: GarmentSeam[] }, id: AddedPartId, cut: KnotCut): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const [[key, names]] = DEEL_TRIM_EDGES.opening;
  const base = pieces.find((piece) => piece.key === key), run = base && trimRun(base, names);
  if (!base || !run) return { pieces, seams };
  let marked = base;
  const made = cut.at.map((share, k) => {
    const { at, way } = along(run.points, 1 - share), inward = { x: -run.outward * way.y, y: run.outward * way.x };
    const middle = { x: at.x + inward.x * INSET, y: at.y + inward.y * INSET }, point = (a: number, b: number) => ({ x: middle.x + (way.x * a + inward.x * b) * HALF, y: middle.y + (way.y * a + inward.y * b) * HALF });
    const one = patchOnMark(marked, k ? `${id}-${k + 1}` : id, id, [point(-0.3, -0.85), point(0.3, -0.85), point(1, 0), point(0, 1), point(-1, 0)]);
    marked = one.base;
    return one;
  });
  return { pieces: [...pieces.map((piece) => (piece === base ? marked : piece)), ...made.map(({ piece }) => piece)], seams: [...seams, ...made.map(({ seam }) => seam)] };
}
