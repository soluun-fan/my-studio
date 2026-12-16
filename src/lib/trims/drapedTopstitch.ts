import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { Point } from "@/types/pattern";

/**
 * A piece's cloth as drawn: `count` points of its own (lip copies after them are left out), their texture place (`uv`, m of
 * fabric: the cut piece's x times its face, minus y), where they are now (`position`, m) and, if known, their normals.
 */
export type ClothSurface = { uv: ArrayLike<number>; position: ArrayLike<number>; normal?: ArrayLike<number>; index: ArrayLike<number>; count: number };
/**
 * How a 2D piece is cut: on the fold (both halves in one cloth piece), as a pair or once; where its outline starts and how far it
 * reaches across (cm, `xRange`), and a drawn piece's grain turn in degrees.
 */
export type PieceCut = { cut: "fold" | "pair" | "single"; start: Point; xRange: [number, number]; grainAngle?: number };

/** Spacing (cm) of the points a row is followed by on the cloth. */
const STEP_CM = 0.4;
/** Threads float this far (m) off the cloth, as the hem stitches do. */
const LIFT_M = 0.0007;

const onGrain = (point: Point, start: Point, degrees = 0): Point => {
  if (!degrees) return point;
  const angle = (-degrees * Math.PI) / 180, x = point.x - start.x, y = point.y - start.y;
  return { x: start.x + x * Math.cos(angle) - y * Math.sin(angle), y: start.y + x * Math.sin(angle) + y * Math.cos(angle) };
};

/** The triangle (its three corners and weights) whose texture place holds (u, v), or null. */
function locate(surface: ClothSurface, u: number, v: number): { corners: number[]; weights: number[] } | null {
  const { uv, index, count } = surface;
  for (let t = 0; t + 2 < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2];
    if (a >= count || b >= count || c >= count) continue;
    const ax = uv[a * 2], ay = uv[a * 2 + 1], bx = uv[b * 2], by = uv[b * 2 + 1], cx = uv[c * 2], cy = uv[c * 2 + 1];
    if (u < Math.min(ax, bx, cx) - 1e-9 || u > Math.max(ax, bx, cx) + 1e-9 || v < Math.min(ay, by, cy) - 1e-9 || v > Math.max(ay, by, cy) + 1e-9) continue;
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(d) < 1e-14) continue;
    const wa = ((by - cy) * (u - cx) + (cx - bx) * (v - cy)) / d, wb = ((cy - ay) * (u - cx) + (ax - cx) * (v - cy)) / d;
    if (wa >= -1e-9 && wb >= -1e-9 && wa + wb <= 1 + 1e-9) return { corners: [a, b, c], weights: [wa, wb, 1 - wa - wb] };
  }
  return null;
}

/** Each row followed over the cloth with x taken as `sign`: unbroken runs of 3D points (m) where the row lies on this piece. */
function runsOf(surface: ClothSurface, rows: Point[][], piece: PieceCut, sign: 1 | -1): [number, number, number][][] {
  const runs: [number, number, number][][] = [];
  for (const row of rows) {
    const steps = Math.max(1, Math.ceil(polylineLength(row) / STEP_CM));
    let run: [number, number, number][] = [];
    for (const point of resamplePolyline(row, steps)) {
      const turned = onGrain(point, piece.start, piece.grainAngle);
      const at = locate(surface, (sign * turned.x) / 100, -turned.y / 100);
      if (!at) { if (run.length > 1) runs.push(run); run = []; continue; }
      run.push([0, 1, 2].map((axis) => at.corners.reduce((sum, corner, k) =>
        sum + (surface.position[corner * 3 + axis] + (surface.normal ? surface.normal[corner * 3 + axis] * LIFT_M : 0)) * at.weights[k], 0)) as [number, number, number]);
    }
    if (run.length > 1) runs.push(run);
  }
  return runs;
}

/**
 * Which way round x lies in this cloth piece's texture: a piece cut twice may be mirrored in one copy (a trouser leg) and not in
 * another (a sleeve, whose face turns it back), so the sign is the one under which the cloth reaches as far each way as the 2D
 * outline does.
 */
function signOf(surface: ClothSurface, [low, high]: [number, number]): 1 | -1 {
  let least = Infinity, most = -Infinity;
  for (let v = 0; v < surface.count; v++) { least = Math.min(least, surface.uv[v * 2] * 100); most = Math.max(most, surface.uv[v * 2] * 100); }
  return Math.abs(least - low) + Math.abs(most - high) <= Math.abs(least + high) + Math.abs(most + low) ? 1 : -1;
}

/**
 * A topstitch's rows (cm, the 2D piece's frame) drawn on one draped cloth piece (G3, render only): each point found in the
 * piece's texture layout, which is the cut piece's own flat shape, and put where that spot of cloth now is. A piece cut on the
 * fold carries the row on both halves; a piece cut twice, or once, on whichever side it was cut. Rows off the piece are left out
 * (a band, folded in half to be sewn on, is laid out in a frame of its own and gets none).
 */
export function drapedTopstitch(surface: ClothSurface, rows: Point[][], piece: PieceCut): [number, number, number][][] {
  if (piece.cut === "fold") return [...runsOf(surface, rows, piece, 1), ...runsOf(surface, rows, piece, -1)];
  return runsOf(surface, rows, piece, signOf(surface, piece.xRange));
}
