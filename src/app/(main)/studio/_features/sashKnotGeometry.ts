import { BufferGeometry, Float32BufferAttribute, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { plainClothAttributes } from "./plainClothAttributes";

/**
 * The knot's lump against the sash's width: this wide round the sash, this high, and this deep (m). Owner, 2026-12-23: "do we really
 * need this huge knot": a small flat knot, the wound plies of the бүс the thing that reads (was 0.62, 0.5, 0.03).
 */
const [ALONG, UP, DEEP] = [0.34, 0.3, 0.014];
/** Gathers pulled into the lump from all round, and how deep they are. */
const GATHERS = 7;
const GATHER_DEPTH = 0.08;
/** The cloth wrapped across the lump: its width against the sash's, how far it stands over the lump, its tilt (rad) and pleats. */
const WRAP = { share: 0.36, stand: 0.006, tilt: 0.32, pleats: 2.5, pleatDepth: 0.0022 };
const [WRAP_ROUND, WRAP_ACROSS] = [20, 8];

/** The lump: the cloth of both ends pulled into the knot, flat behind where it lies on the wound sash. */
function lump(width: number): BufferGeometry {
  const geometry = new SphereGeometry(1, 28, 18), position = geometry.getAttribute("position"), uv = geometry.getAttribute("uv");
  for (let k = 0; k < position.count; k++) {
    const [x, y, z] = [position.getX(k), position.getY(k), position.getZ(k)];
    const turn = Math.atan2(y, x), rim = Math.hypot(x, y);
    const gather = 1 + GATHER_DEPTH * Math.sin(GATHERS * turn + 3 * rim) * rim;
    position.setXYZ(k, x * gather * ALONG * width, y * gather * UP * width, Math.max(z, -0.2) * DEEP);
    uv.setXY(k, uv.getX(k) * Math.PI * width, uv.getY(k) * width);
  }
  return geometry;
}

/** The band of cloth wrapped over the lump from below to above, a little on the slant, pleated across as it is pulled tight. */
function wrap(width: number): BufferGeometry {
  const half = (WRAP.share * width) / 2, [rise, deep] = [UP * width * 1.08, DEEP + WRAP.stand];
  const points: number[] = [], uvs: number[] = [], index: number[] = [];
  for (let i = 0; i <= WRAP_ROUND; i++) {
    const angle = -Math.PI * 0.55 + (i / WRAP_ROUND) * Math.PI * 1.1;
    for (let j = 0; j <= WRAP_ACROSS; j++) {
      const t = (j / WRAP_ACROSS) * 2 - 1, pleat = WRAP.pleatDepth * Math.cos(t * Math.PI * WRAP.pleats) * Math.cos(angle);
      const [x, y, z] = [t * half * (1 - 0.25 * Math.cos(angle)), rise * Math.sin(angle), (deep + pleat) * Math.cos(angle) - 0.004];
      const [c, s] = [Math.cos(WRAP.tilt), Math.sin(WRAP.tilt)];
      points.push(x * c - y * s, x * s + y * c, z);
      uvs.push(t * half, angle * rise);
    }
  }
  const row = WRAP_ACROSS + 1;
  for (let i = 0; i < WRAP_ROUND; i++) for (let j = 0; j < WRAP_ACROSS; j++) { const a = i * row + j; index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row); }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * A tied sash's knot (local m: x round the sash, y up, z out of it), D-91: the lump of cloth gathered into it from every side, with
 * the band that ties it wrapped over it on the slant, pleated as it is pulled tight. Texture in m. Drawn only, never simulated.
 */
export function sashKnotGeometry(width: number): BufferGeometry {
  const geometry = mergeGeometries([lump(width).toNonIndexed(), wrap(width).toNonIndexed()]);
  geometry.computeVertexNormals();
  return plainClothAttributes(geometry);
}
