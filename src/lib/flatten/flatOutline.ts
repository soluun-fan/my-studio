import type { CutRegion, FlatPatch } from "@/types/flatten";
import type { FreePiece } from "@/types/freePiece";
import type { Point } from "@/types/pattern";
import { flatUpTurn } from "./flatUpTurn";

/** Rim points closer than this (cm) to the straight line past them are dropped from the outline. */
const TOLERANCE_CM = 0.1;

/** Douglas–Peucker: the points of an open polyline to keep (ends always) so none dropped is farther than the tolerance. */
function keep(points: Point[], first: number, last: number, kept: Set<number>): void {
  const a = points[first], b = points[last];
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  let far = -1, farthest = TOLERANCE_CM;
  for (let i = first + 1; i < last; i++) {
    const p = points[i];
    const away = length > 0 ? Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / length : Math.hypot(p.x - a.x, p.y - a.y);
    if (away > farthest) [far, farthest] = [i, away];
  }
  if (far < 0) return;
  kept.add(far);
  keep(points, first, far, kept);
  keep(points, far, last, kept);
}

/**
 * A flattened pen region as a pattern outline (cm, y down, as drafted pieces), for a free piece: turned so that up on the
 * body is up on the piece (the straight grain then runs down it, as for a bodice), seen from the right side, its rim
 * simplified to straight lines within 1 mm. The pen points stay corners of the outline, and the outline starts at the first.
 * Surface coordinates are taken as metres.
 */
export function flatOutline({ patch, boundary, corners }: CutRegion, flat: FlatPatch): Pick<FreePiece, "start" | "outline"> {
  const turn = flatUpTurn(patch, flat);
  const cos = Math.cos(turn), sin = Math.sin(turn);
  // Flat y is up (the piece seen from outside); the pattern's y is down, so up on the body becomes −y, without mirroring.
  const pointOf = (index: number): Point => {
    const x = flat.points[index * 2], y = flat.points[index * 2 + 1];
    return { x: (x * cos - y * sin) * 100, y: -(x * sin + y * cos) * 100 };
  };
  const firstCorner = Math.max(0, boundary.indexOf(corners[0]));
  const rim = [...boundary.slice(firstCorner), ...boundary.slice(0, firstCorner)];
  const points = [...rim, rim[0]].map(pointOf);
  const cornerSet = new Set(corners);
  const kept = new Set<number>([0, rim.length]);
  rim.forEach((point, k) => { if (cornerSet.has(point)) kept.add(k); });
  const anchors = [...kept].sort((a, b) => a - b);
  for (let k = 0; k + 1 < anchors.length; k++) keep(points, anchors[k], anchors[k + 1], kept);
  const order = [...kept].sort((a, b) => a - b).filter((k) => k > 0);
  return { start: points[0], outline: order.map((k) => ({ kind: "line" as const, to: points[k] })) };
}
