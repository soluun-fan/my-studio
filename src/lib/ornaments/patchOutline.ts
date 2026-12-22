import type { PatchLook } from "@/types/addedPart";
import type { Point } from "@/types/pattern";

/** Points round a circle patch: enough that the curve reads round when cut and sewn. */
const ROUND = 24;

/**
 * A shaped patch's outline in its box (`width` × `depth`, y down from its top), walked from its top round over its right side: a
 * circle (an ellipse in a box not square), a diamond, a tied bow (two loops either side of a knot, its tails below) or a ribbon tie (a
 * knot and two tails). The first two points are the patch's top, the short stretch left unsewn on the 3D garment as a plain patch's
 * top is; everything else is stitched down. D-73; the shapes are ours.
 */
export function patchOutline(look: PatchLook, width: number, depth: number): Point[] {
  const at = (x: number, y: number): Point => ({ x: x * width, y: y * depth });
  if (look === "circle") return Array.from({ length: ROUND }, (_, k) => {
    const angle = -Math.PI / 2 - Math.PI / ROUND + (2 * Math.PI * k) / ROUND;
    return at(0.5 + 0.5 * Math.cos(angle), 0.5 + 0.5 * Math.sin(angle));
  });
  if (look === "diamond") return [at(0.42, 0.08), at(0.58, 0.08), at(1, 0.5), at(0.5, 1), at(0, 0.5)];
  if (look === "bow") return [at(0.44, 0.3), at(0.56, 0.3), at(0.95, 0.05), at(1, 0.55), at(0.6, 0.48), at(0.78, 1), at(0.6, 0.95), at(0.5, 0.58),
    at(0.4, 0.95), at(0.22, 1), at(0.4, 0.48), at(0, 0.55), at(0.05, 0.05)];
  return [at(0.38, 0), at(0.62, 0), at(0.6, 0.3), at(0.95, 0.95), at(0.75, 1), at(0.5, 0.42), at(0.25, 1), at(0.05, 0.95), at(0.4, 0.3)];
}
