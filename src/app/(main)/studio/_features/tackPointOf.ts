import type { BufferGeometry } from "three";
import type { Point } from "@/types/pattern";

/**
 * The point of a piece (cm, in its flat frame, as tacks keep it) at texture position `uv` (m of fabric) on its cloth. The texture is
 * the flat piece with y turned over and, on a piece cut face down, x too: which, the flat shape the piece unfolds to says.
 */
export function tackPointOf(geometry: BufferGeometry, uv: { x: number; y: number }): Point {
  const texture = geometry.getAttribute("uv"), flat = geometry.morphAttributes.position?.[0];
  let face = 1;
  if (flat) {
    for (let v = 1; v < texture.count && v < flat.count; v++) {
      const along = flat.getX(v) - flat.getX(0), across = texture.getX(v) - texture.getX(0);
      if (Math.abs(along) > 1e-4) { face = Math.sign(across / along) || 1; break; }
    }
  }
  return { x: Math.round(uv.x * face * 1000) / 10, y: Math.round(-uv.y * 1000) / 10 };
}
