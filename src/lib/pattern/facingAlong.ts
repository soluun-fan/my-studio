import type { OutlineSegment, PieceDraft, PieceId, Point } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";

type Outlined = Pick<PieceDraft, "start" | "outline">;

/** The points along the edges named, from the first of them, as one run round the (closed) outline. */
function runAlong({ start, outline }: Outlined, edges: readonly string[]): Point[] {
  const isOn = (k: number) => edges.includes(outline[(k + outline.length) % outline.length].edge ?? "");
  const first = outline.findIndex((_, k) => isOn(k) && !isOn(k - 1));
  if (first < 0) throw new Error(`No ${edges.join(", ")} to face`);
  const corners = [start, ...outline.map(({ to }) => to)];
  const points: Point[] = [];
  for (let step = 0; step < outline.length && isOn(first + step); step++) {
    const k = (first + step) % outline.length;
    points.push(...flattenOutline(corners[k], [outline[k]]).points.slice(points.length ? 1 : 0));
  }
  return points;
}

/** The run moved `width` into the piece (it lies to the right of a clockwise outline on screen), corners mitred. */
function inwards(points: Point[], width: number): Point[] {
  const normals = points.slice(1).map((to, k) => {
    const from = points[k], length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    return { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
  });
  return points.map((point, k) => {
    const [a, b] = [normals[Math.max(0, k - 1)], normals[Math.min(normals.length - 1, k)]];
    const sum = { x: a.x + b.x, y: a.y + b.y }, length = Math.hypot(sum.x, sum.y) || 1;
    const along = { x: sum.x / length, y: sum.y / length };
    const reach = width / Math.max(0.5, along.x * b.x + along.y * b.y);
    return { x: point.x + along.x * reach, y: point.y + along.y * reach };
  });
}

/**
 * A facing (өнгөлгөө): a band `width` cm wide cut to the shape of a piece's edges (`edges`, consecutive round its outline),
 * sewn to them face to face and turned inside. `isFoldAtStart`: the run starts on the piece's fold, so the facing is cut on it.
 * Its grain is the piece's (straight down).
 */
export function facingAlong(id: PieceId, piece: Outlined, edges: readonly string[], width: number, cut: PieceDraft["cut"], isFoldAtStart = false): PieceDraft {
  const along = runAlong(piece, edges), inner = inwards(along, width).reverse();
  const line = (to: Point, edge: string): OutlineSegment => ({ kind: "line", to, edge });
  const outline = [
    ...along.slice(1).map((to) => line(to, "faced")),
    ...inner.map((to, k) => line(to, k === 0 ? "end" : "inner")),
    isFoldAtStart ? { kind: "line" as const, to: along[0], onFold: true } : line(along[0], "end"),
  ];
  const all = [...along, ...inner], ys = all.map(({ y }) => y), xs = all.map(({ x }) => x);
  const middle = Math.floor(along.length / 2), opposite = inner[inner.length - 1 - middle];
  const grainX = (Math.min(...xs) + Math.max(...xs)) / 2, top = Math.min(...ys), bottom = Math.max(...ys);
  return {
    id,
    cut,
    start: along[0],
    outline,
    notches: [],
    grainline: { from: { x: grainX, y: top + (bottom - top) * 0.2 }, to: { x: grainX, y: top + (bottom - top) * 0.8 } },
    labelAt: { x: (along[middle].x + opposite.x) / 2, y: (along[middle].y + opposite.y) / 2 },
    dimensions: [],
  };
}
