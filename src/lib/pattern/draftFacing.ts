import type { PieceDraft, PieceId, Point } from "@/types/pattern";

/** `edge` moved `width` square off itself, to the left of its run (y down, as on screen), each point along its corner's mean. */
function offset(edge: Point[], width: number): Point[] {
  return edge.map((p, i) => {
    const a = edge[Math.max(0, i - 1)], b = edge[Math.min(edge.length - 1, i + 1)], length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: p.x + ((b.y - a.y) / length) * width, y: p.y - ((b.x - a.x) / length) * width };
  });
}

/**
 * A facing (хажлага): a band cut to the shape of the edge it finishes (`edge`, cm, the garment lying to the left of its run), `width`
 * wide. The edge itself is marked as sewn to the garment; the inner edge is left free.
 */
export function draftFacing(id: PieceId, edge: Point[], width: number, cut: PieceDraft["cut"]): PieceDraft {
  const inner = offset(edge, width).reverse(), ring = [...edge, ...inner];
  // Run the same way round as every drafted piece (`draftStrip`), so the allowance is added outside it.
  const area = ring.reduce((sum, p, i) => sum + p.x * ring[(i + 1) % ring.length].y - ring[(i + 1) % ring.length].x * p.y, 0);
  const ordered = area < 0 ? [ring[0], ...ring.slice(1).reverse()] : ring, around = [...ordered.slice(1), ordered[0]];
  const middle = edge[Math.floor(edge.length / 2)], inside = inner[Math.floor(inner.length / 2)];
  const label = { x: (middle.x + inside.x) / 2, y: (middle.y + inside.y) / 2 };
  return {
    id,
    cut,
    start: ordered[0],
    outline: around.map((to) => ({ kind: "line", to })),
    notches: [],
    // Cut on the garment's own grain, which runs down the deel (y).
    grainline: { from: { x: label.x, y: label.y - width * 0.3 }, to: { x: label.x, y: label.y + width * 0.3 } },
    labelAt: label,
    dimensions: [],
  };
}
