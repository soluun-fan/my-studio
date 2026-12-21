import type { Point } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";

/** An affine map of the plane, row by row: x' = a x + b y + c, y' = d x + e y + f. */
export type Affine = [number, number, number, number, number, number];

const then = ([a, b, c, d, e, f]: Affine, [g, h, i, j, k, l]: Affine): Affine =>
  [g * a + h * d, g * b + h * e, g * c + h * f + i, j * a + k * d, j * b + k * e, j * c + k * f + l];
const turnAbout = (radians: number, { x, y }: Point): Affine => {
  const cos = Math.cos(radians), sin = Math.sin(radians);
  return [cos, -sin, x - cos * x + sin * y, sin, cos, y - sin * x - cos * y];
};

/**
 * Where a graphic's picture lies in a cloth piece's texture layout (F4): the map from the cloth's uv (m of fabric, `sign` times the
 * cut piece's x and minus its y, after a drawn piece's grain turn) to the picture's own place (0 to 1 across, 0 at its foot to 1
 * at its head, as a texture reads it). Outside 0 to 1 the cloth shows no picture.
 */
export function graphicUvMatrix(graphic: Pick<PieceGraphic, "x" | "y" | "width" | "aspect" | "angle">, sign: 1 | -1, start: Point, grainDegrees = 0): Affine {
  // uv back to the cut piece's frame (cm), then the grain turn undone (the layout turns the piece by minus the grain).
  const toFrame: Affine = [100 * sign, 0, 0, 0, -100, 0];
  const unGrain = turnAbout((grainDegrees * Math.PI) / 180, start);
  // Into the graphic's own frame, its middle at 0 and its turn undone, then scaled to the picture.
  const height = graphic.width * graphic.aspect;
  const unTurn = turnAbout((-graphic.angle * Math.PI) / 180, { x: graphic.x, y: graphic.y });
  const toPicture: Affine = [1 / graphic.width, 0, 0.5 - graphic.x / graphic.width, 0, -1 / height, 0.5 + graphic.y / height];
  return then(then(then(toFrame, unGrain), unTurn), toPicture);
}
