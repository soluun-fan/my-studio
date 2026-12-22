import type { KheeDrawing, KheeStroke } from "@/types/prints";
import { arcPoints } from "./arcPoints";
import { olziiDrawing } from "./olziiDrawing";

const TILE = 64, MIDDLE = TILE / 2;
/** The rings (mm from the middle) and how wide each is drawn; the knot inside is the өлзий shrunk to this share. */
const RING = { outer: 29, outerWidth: 2.4, inner: 24.2, innerWidth: 1, beads: 26.6, bead: 0.9, beadCount: 18, knot: 0.68 };

const circle = (r: number, width: number, cx = MIDDLE, cy = MIDDLE): KheeStroke => ({ points: arcPoints(cx, cy, r, 0, 2 * Math.PI, 72), isClosed: true, width });

/**
 * A roundel (медальон, D-77): our own construction, not copied art: a broad outer ring, a ring of beads between it and a thin
 * inner ring, and the өлзий knot (`olziiDrawing`) shrunk to sit inside, as the round medallions woven or embroidered on festive deels.
 */
export function roundelDrawing(): KheeDrawing {
  const knot = olziiDrawing().strokes.map((stroke) => ({
    ...stroke,
    points: stroke.points.map(({ x, y }) => ({ x: MIDDLE + (x - MIDDLE) * RING.knot, y: MIDDLE + (y - MIDDLE) * RING.knot })),
    width: stroke.width * RING.knot,
    ...(stroke.halo ? { halo: stroke.halo * RING.knot } : {}),
  }));
  const beads = Array.from({ length: RING.beadCount }, (_, k) => {
    const angle = (k / RING.beadCount) * 2 * Math.PI;
    return circle(RING.bead, RING.bead, MIDDLE + RING.beads * Math.cos(angle), MIDDLE + RING.beads * Math.sin(angle));
  });
  return { tileMm: TILE, strokes: [circle(RING.outer, RING.outerWidth), circle(RING.inner, RING.innerWidth), ...beads, ...knot] };
}
