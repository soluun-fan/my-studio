import type { FlatPatch, SurfacePatch } from "@/types/flatten";

/**
 * The angle (radians, counter-clockwise) to turn a flattened patch by so that up on the body is up on the piece: the flat
 * direction along which the points' height on the body (y) rises fastest, by least squares, turned onto +y.
 */
export function flatUpTurn(patch: SurfacePatch, flat: FlatPatch): number {
  const count = flat.points.length / 2;
  let sx = 0, sy = 0, sh = 0, sxx = 0, sxy = 0, syy = 0, sxh = 0, syh = 0;
  for (let i = 0; i < count; i++) {
    const x = flat.points[i * 2], y = flat.points[i * 2 + 1], h = patch.positions[i * 3 + 1];
    sx += x; sy += y; sh += h; sxx += x * x; sxy += x * y; syy += y * y; sxh += x * h; syh += y * h;
  }
  const cxx = sxx - (sx * sx) / count, cxy = sxy - (sx * sy) / count, cyy = syy - (sy * sy) / count;
  const cxh = sxh - (sx * sh) / count, cyh = syh - (sy * sh) / count;
  const determinant = cxx * cyy - cxy * cxy;
  const upX = determinant !== 0 ? (cyy * cxh - cxy * cyh) / determinant : 0;
  const upY = determinant !== 0 ? (cxx * cyh - cxy * cxh) / determinant : 1;
  return Math.PI / 2 - Math.atan2(upY, upX);
}
