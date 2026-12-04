import { Vector3 } from "three";
import type { MeshedPanel, StitchBinding } from "@/types/drape";

const POINTS = 120;
/** Stitching stops this far (m) short of the side seams. */
const INSET = 0.003;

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
 * Hem topstitching (a twin-needle cover stitch): straight rows `above` metres up from the piece's hem edge (the
 * largest pattern y), across the whole piece, each point glued to the triangle it falls in so it moves with the cloth.
 */
export function hemStitchBindings(panel: MeshedPanel, above: number[]): StitchBinding[] {
  const hemY = Math.max(...panel.points.map((point) => point.y));
  return above.map((distance) => {
    const y = hemY - distance;
    const crossings: number[] = [];
    for (let t = 0; t < panel.triangles.length / 3; t++) {
      for (let k = 0; k < 3; k++) {
        const a = panel.points[panel.triangles[t * 3 + k]], b = panel.points[panel.triangles[t * 3 + ((k + 1) % 3)]];
        if (a.y > y !== b.y > y) crossings.push(a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y));
      }
    }
    const from = Math.min(...crossings) + INSET, to = Math.max(...crossings) - INSET;
    const particles: number[] = [], weights: number[] = [];
    for (let i = 0; i <= POINTS; i++) {
      const x = from + ((to - from) * i) / POINTS;
      for (let t = 0; t < panel.triangles.length / 3; t++) {
        const found = weightsIn(panel, t, x, y);
        if (!found) continue;
        for (let k = 0; k < 3; k++) { particles.push(panel.particleOf[panel.triangles[t * 3 + k]]); weights.push(found[k]); }
        break;
      }
    }
    return { line: Array.from({ length: weights.length / 3 }, () => new Vector3()), particles: Uint32Array.from(particles), weights: Float64Array.from(weights) };
  });
}
