import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { Point } from "@/types/pattern";

/**
 * A piece's cloth as laid out: `count` points of its own (lip copies after them are left out), their texture place (`uv`, m of
 * fabric: the cut piece's x times its face, minus y) and its triangles. It never changes while the cloth moves.
 */
export type ClothLayout = { uv: ArrayLike<number>; index: ArrayLike<number>; count: number };
/** A thread point: a mix of three of the cloth's points (its triangle's corners), so it moves with the cloth. */
export type Anchor = { corners: [number, number, number]; weights: [number, number, number] };
/**
 * How a 2D piece is cut: on the fold (both halves in one cloth piece), as a pair or once; where its outline starts and how far it
 * reaches across (cm, `xRange`), and a drawn piece's grain turn in degrees. `band`: the piece is a band (its 2D height, cm, from
 * `low` to `high`), cut twice as wide and folded lengthways, both raw edges sewn on together.
 */
export type PieceCut = { cut: "fold" | "pair" | "single"; start: Point; xRange: [number, number]; grainAngle?: number; band?: { low: number; high: number } };
/** Which way round the cloth's texture runs: x (and, on a band, its height) taken as + or −. */
type Signs = { x: 1 | -1; y: 1 | -1 };

/** Spacing (cm) of the points a row is followed by on the cloth. */
const STEP_CM = 0.4;

const onGrain = (point: Point, start: Point, degrees = 0): Point => {
  if (!degrees) return point;
  const angle = (-degrees * Math.PI) / 180, x = point.x - start.x, y = point.y - start.y;
  return { x: start.x + x * Math.cos(angle) - y * Math.sin(angle), y: start.y + x * Math.sin(angle) + y * Math.cos(angle) };
};

/** The triangle (its three corners and weights) whose texture place holds (u, v), or null. */
function locate(surface: ClothLayout, u: number, v: number): Anchor | null {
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

/**
 * A 2D point's texture place on the cloth (m). A band shows its outer half only, sewn edge at 0 and fold at its finished height:
 * a point lies as far from the seam as it lies from the nearer raw edge in 2D.
 */
function textureAt(point: Point, piece: PieceCut, signs: Signs): [number, number] {
  if (!piece.band) return [(signs.x * point.x) / 100, -point.y / 100];
  const fromSeam = Math.min(point.y - piece.band.low, piece.band.high - point.y);
  return [(signs.x * point.x) / 100, (signs.y * fromSeam) / 100];
}

/** Each row followed over the cloth with the texture's signs: unbroken runs of anchors where the row lies on this piece. */
function runsOf(surface: ClothLayout, rows: Point[][], piece: PieceCut, signs: Signs): Anchor[][] {
  const runs: Anchor[][] = [];
  for (const row of rows) {
    const steps = Math.max(1, Math.ceil(polylineLength(row) / STEP_CM));
    let run: Anchor[] = [];
    for (const point of resamplePolyline(row, steps)) {
      const turned = onGrain(point, piece.start, piece.grainAngle);
      const at = locate(surface, ...textureAt(turned, piece, signs));
      if (!at) { if (run.length > 1) runs.push(run); run = []; continue; }
      run.push(at);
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
function signsOf(surface: ClothLayout, [low, high]: [number, number]): Signs {
  let least = Infinity, most = -Infinity, lowest = Infinity, highest = -Infinity;
  for (let v = 0; v < surface.count; v++) {
    least = Math.min(least, surface.uv[v * 2] * 100); most = Math.max(most, surface.uv[v * 2] * 100);
    lowest = Math.min(lowest, surface.uv[v * 2 + 1]); highest = Math.max(highest, surface.uv[v * 2 + 1]);
  }
  // A band stands one way off its seam (a neckband up, an armhole band down the arm): its height is on the side it reaches to.
  return { x: Math.abs(least - low) + Math.abs(most - high) <= Math.abs(least + high) + Math.abs(most + low) ? 1 : -1, y: highest >= -lowest ? 1 : -1 };
}

/**
 * Where a topstitch's rows (cm, the 2D piece's frame) lie on one cloth piece (G3, render only): each point found in the piece's
 * texture layout, which is the cut piece's own flat shape, as a mix of its triangle's corners (`anchoredPoints` puts them where
 * that cloth now is, draped or moving). A piece cut on the
 * fold carries the row on both halves; a piece cut twice, or once, on whichever side it was cut; a band on its outer half, both
 * raw edges sewn on together. Rows off the piece are left out.
 */
export function topstitchAnchors(surface: ClothLayout, rows: Point[][], piece: PieceCut): Anchor[][] {
  if (piece.cut === "fold") return [...runsOf(surface, rows, piece, { x: 1, y: 1 }), ...runsOf(surface, rows, piece, { x: -1, y: 1 })];
  return runsOf(surface, rows, piece, signsOf(surface, piece.xRange));
}
