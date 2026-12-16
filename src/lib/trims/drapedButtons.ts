import type { DrapedButton } from "@/types/buttons";
import type { Point } from "@/types/pattern";
import { clothSignOf } from "./clothSignOf";
import type { ClothSurface, PieceCut } from "./drapedTopstitch";
import { locateOnCloth } from "./locateOnCloth";

/** Closer than this (cm) to a fold, a button is on the fold itself: one button, not a mirrored pair. */
const ON_FOLD_CM = 0.3;

const turned = (point: Point, start: Point, degrees = 0): Point => {
  if (!degrees) return point;
  const angle = (-degrees * Math.PI) / 180, x = point.x - start.x, y = point.y - start.y;
  return { x: start.x + x * Math.cos(angle) - y * Math.sin(angle), y: start.y + x * Math.sin(angle) + y * Math.cos(angle) };
};

/** The spot of cloth at (u, v) and the way the cloth faces there (the vertex normals if known, else the triangle's own). */
function spotOf(surface: ClothSurface, u: number, v: number): DrapedButton | null {
  const at = locateOnCloth(surface, u, v);
  if (!at) return null;
  const { corners, weights } = at, p = surface.position, n = surface.normal;
  const mix = (values: ArrayLike<number>) => [0, 1, 2].map((axis) => corners.reduce((sum, corner, k) => sum + values[corner * 3 + axis] * weights[k], 0));
  const position = mix(p) as [number, number, number];
  let normal = n ? mix(n) : (() => {
    const [a, b, c] = corners.map((corner) => [0, 1, 2].map((axis) => p[corner * 3 + axis]));
    const e = [0, 1, 2].map((i) => b[i] - a[i]), f = [0, 1, 2].map((i) => c[i] - a[i]);
    return [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  })();
  const length = Math.hypot(...normal) || 1;
  normal = normal.map((value) => value / length);
  return { position, normal: normal as [number, number, number] };
}

/**
 * Where a button sewn at `at` (cm, the 2D piece's frame) sits on one draped cloth piece (G1, render only): found in the piece's
 * texture layout, its own flat cut shape, so the drape is untouched. A piece cut on the fold carries it on both halves (one button
 * when it sits on the fold); a piece cut twice or once, on the side it was cut. Empty when the spot is off this cloth piece.
 */
export function drapedButtons(surface: ClothSurface, at: Point, piece: PieceCut): DrapedButton[] {
  const flat = turned(at, piece.start, piece.grainAngle);
  const signs: (1 | -1)[] = piece.cut !== "fold" ? [clothSignOf(surface, piece.xRange)] : Math.abs(flat.x) < ON_FOLD_CM ? [1] : [1, -1];
  return signs.flatMap((sign) => spotOf(surface, (sign * flat.x) / 100, -flat.y / 100) ?? []);
}
