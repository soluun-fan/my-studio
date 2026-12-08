import { Vector3 } from "three";
import type { MeshedPanel, StitchBinding } from "@/types/drape";
import { hemEdgeY } from "./hemEdgeY";

const POINTS = 120;
/** Stitching starts this far (m) in from the piece's widest points. */
const INSET = 0.003;
/** Half width (m) over which the edge's slope is read. */
const REACH = 0.001;

/** Corner weights of (x, y) in a flat triangle, or null when it lies outside. */
function weightsIn(panel: MeshedPanel, t: number, x: number, y: number): [number, number, number] | null {
  const [a, b, c] = [0, 1, 2].map((k) => panel.points[panel.triangles[t * 3 + k]]);
  const d = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
  if (Math.abs(d) < 1e-14) return null;
  const wa = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / d;
  const wb = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / d;
  const wc = 1 - wa - wb;
  return wa >= -1e-9 && wb >= -1e-9 && wc >= -1e-9 ? [wa, wb, wc] : null;
}

/**
 * Hem topstitching (a twin-needle cover stitch): rows `above` metres up from the piece's hem edge, following it (a
 * curved front hem too) across the whole piece, each point glued to the piece triangle it falls in so it moves with the
 * cloth. Rows at one fixed height cut across a curved hem and only showed where they still crossed the cloth.
 */
export function hemStitchBindings(panel: MeshedPanel, above: number[]): StitchBinding[] {
  const hem = hemEdgeY(panel);
  const xs = panel.points.map((point) => point.x);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  // Sampled edge to edge; points that fall outside the cloth (past the side seams) are left out.
  const from = left + INSET, to = right - INSET;
  // Where the piece is wider than its hem, the lowest edge past the hem's corner is the side seam: it climbs steeply, and
  // stitching must not follow it up.
  const isOnHem = (x: number) => Math.abs(hem(x + REACH) - hem(x - REACH)) < 2 * REACH;
  return above.map((distance) => {
    const corners: number[] = [], weights: number[] = [];
    for (let i = 0; i <= POINTS; i++) {
      const x = from + ((to - from) * i) / POINTS;
      if (!isOnHem(x)) continue;
      const y = hem(x) - distance;
      for (let t = 0; t < panel.triangles.length / 3; t++) {
        const found = weightsIn(panel, t, x, y);
        if (!found) continue;
        for (let k = 0; k < 3; k++) { corners.push(panel.triangles[t * 3 + k]); weights.push(found[k]); }
        break;
      }
    }
    return { line: Array.from({ length: weights.length / 3 }, () => new Vector3()), corners: Uint32Array.from(corners), weights: Float64Array.from(weights) };
  });
}
