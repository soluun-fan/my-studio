import { SphereGeometry } from "three";
import type { BufferGeometry } from "three";
import { plainClothAttributes } from "./plainClothAttributes";

/** The knot's size against the sash's width: as wide, a little lower, and this deep (m). */
const [ALONG, UP, DEEP] = [0.45, 0.55, 0.026];
/** Gathers pulled into the knot from all round, and how deep they are. */
const GATHERS = 5;
const GATHER_DEPTH = 0.06;

/** A tied sash's knot (local m: x round the sash, y up, z out of it), the cloth gathered into it from every side. Texture in m. */
export function sashKnotGeometry(width: number): BufferGeometry {
  const geometry = new SphereGeometry(1, 28, 18);
  const position = geometry.getAttribute("position"), uv = geometry.getAttribute("uv");
  for (let k = 0; k < position.count; k++) {
    const [x, y, z] = [position.getX(k), position.getY(k), position.getZ(k)];
    const turn = Math.atan2(y, x), rim = Math.hypot(x, y);
    const gather = 1 + GATHER_DEPTH * Math.sin(GATHERS * turn + 3 * rim) * rim;
    // Flat behind, where it lies on the sash.
    position.setXYZ(k, x * gather * ALONG * width, y * gather * UP * width, Math.max(z, -0.2) * DEEP);
    uv.setXY(k, uv.getX(k) * Math.PI * width, uv.getY(k) * width);
  }
  geometry.computeVertexNormals();
  return plainClothAttributes(geometry);
}
