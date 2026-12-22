import type { KheeDrawing, KheeStroke } from "@/types/prints";
import { arcPoints } from "./arcPoints";

const TILE = 64, UNIT = 5.6, WIDTH = 0.42 * UNIT, HALO = 0.26 * UNIT, OVER_HALF = 0.36;
type At = { x: number; y: number };

/** The knot's square grid (0 … 5, strands at 1 … 4) turned 45° and centred in the tile. */
const place = ({ x: a, y: b }: At): At => {
  const p = a - 2.5, q = b - 2.5;
  return { x: TILE / 2 + ((p - q) / Math.SQRT2) * UNIT, y: TILE / 2 + ((p + q) / Math.SQRT2) * UNIT };
};
const stroke = (points: At[], halo = 0): KheeStroke => ({ points: points.map(place), width: WIDTH, ...(halo ? { halo } : {}) });
const STRANDS = [1, 2, 3, 4];
const H = Math.PI / 2;

/**
 * Өлзий (the endless knot), drawn from its construction (D-72): four strands each way across a square, turned 45°; at the middle
 * of each side the two middle strands are joined by a half circle, and at each corner the outer strands of the two sides by
 * three quarters of a circle round the corner. Where strands cross they go over and under in turn (a gap round the one on top).
 */
export function olziiDrawing(): KheeDrawing {
  const strands = STRANDS.flatMap((k) => [stroke([{ x: 0, y: k }, { x: 5, y: k }]), stroke([{ x: k, y: 0 }, { x: k, y: 5 }])]);
  const loops = [
    arcPoints(0, 2.5, 0.5, H, 3 * H), arcPoints(5, 2.5, 0.5, -H, H), arcPoints(2.5, 0, 0.5, 2 * H, 4 * H), arcPoints(2.5, 5, 0.5, 0, 2 * H),
    arcPoints(0, 0, 1, H, 4 * H, 36), arcPoints(5, 0, 1, 2 * H, 5 * H, 36), arcPoints(0, 5, 1, 0, 3 * H, 36), arcPoints(5, 5, 1, -H, 2 * H, 36),
  ].map((points) => stroke(points));
  // At each crossing the strand on top is drawn again, short, with its gap.
  const overs = STRANDS.flatMap((i) => STRANDS.map((j) => ((i + j) % 2 === 0
    ? stroke([{ x: i - OVER_HALF, y: j }, { x: i + OVER_HALF, y: j }], HALO)
    : stroke([{ x: i, y: j - OVER_HALF }, { x: i, y: j + OVER_HALF }], HALO))));
  return { tileMm: TILE, strokes: [...strands, ...loops, ...overs] };
}
